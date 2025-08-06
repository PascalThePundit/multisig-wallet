import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { MultisigWallet } from "../target/types/multisig_wallet";
import { PublicKey, Keypair, SystemProgram, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { expect } from "chai";

describe("multisig-wallet", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.MultisigWallet as Program<MultisigWallet>;

  // Test accounts
  const authority = Keypair.generate();
  const signer1 = Keypair.generate();
  const signer2 = Keypair.generate();
  const signer3 = Keypair.generate();
  const submitter = Keypair.generate();

  // Multisig PDA
  const [multisigPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("multisig"), authority.publicKey.toBuffer()],
    program.programId
  );

  before(async () => {
    // Airdrop SOL to test accounts
    const signature1 = await provider.connection.requestAirdrop(authority.publicKey, 10 * LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(signature1);
    
    const signature2 = await provider.connection.requestAirdrop(signer1.publicKey, 2 * LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(signature2);
    
    const signature3 = await provider.connection.requestAirdrop(signer2.publicKey, 2 * LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(signature3);
    
    const signature4 = await provider.connection.requestAirdrop(signer3.publicKey, 2 * LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(signature4);
  });

  it("Initializes multisig wallet", async () => {
    const signers = [signer1.publicKey, signer2.publicKey, signer3.publicKey];
    const threshold = 2;

    await program.methods
      .initialize(threshold, signers)
      .accounts({
        multisig: multisigPda,
        authority: authority.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([authority])
      .rpc();

    const multisigAccount = await program.account.multisig.fetch(multisigPda);
    expect(multisigAccount.threshold).to.equal(threshold);
    expect(multisigAccount.signers).to.deep.equal(signers);
    expect(multisigAccount.proposalCount.toNumber()).to.equal(0);
  });

  it("Submits a proposal", async () => {
    const instructions = [
      {
        programId: SystemProgram.programId,
        accounts: [
          { pubkey: multisigPda, isSigner: false },
          { pubkey: submitter.publicKey, isSigner: false },
        ],
        data: Buffer.from([]),
      },
    ];

    const [proposalPda] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("proposal"),
        multisigPda.toBuffer(),
        Buffer.from([0, 0, 0, 0, 0, 0, 0, 0]), // proposal count 0
      ],
      program.programId
    );

    await program.methods
      .submitProposal(instructions, 0) // No expiration
      .accounts({
        proposal: proposalPda,
        multisig: multisigPda,
        submitter: signer1.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([signer1])
      .rpc();

    const proposalAccount = await program.account.proposal.fetch(proposalPda);
    expect(proposalAccount.submitter).to.deep.equal(signer1.publicKey);
    expect(proposalAccount.executed).to.be.false;
    expect(proposalAccount.approved).to.have.length(0);
  });

  it("Approves a proposal", async () => {
    const [proposalPda] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("proposal"),
        multisigPda.toBuffer(),
        Buffer.from([0, 0, 0, 0, 0, 0, 0, 0]), // proposal count 0
      ],
      program.programId
    );

    await program.methods
      .approveProposal()
      .accounts({
        proposal: proposalPda,
        multisig: multisigPda,
        approver: signer2.publicKey,
      })
      .signers([signer2])
      .rpc();

    const proposalAccount = await program.account.proposal.fetch(proposalPda);
    expect(proposalAccount.approved).to.include(signer2.publicKey);
  });

  it("Prevents duplicate approvals", async () => {
    const [proposalPda] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("proposal"),
        multisigPda.toBuffer(),
        Buffer.from([0, 0, 0, 0, 0, 0, 0, 0]), // proposal count 0
      ],
      program.programId
    );

    try {
      await program.methods
        .approveProposal()
        .accounts({
          proposal: proposalPda,
          multisig: multisigPda,
          approver: signer2.publicKey,
        })
        .signers([signer2])
        .rpc();
      
      expect.fail("Should have thrown an error for duplicate approval");
    } catch (error) {
      expect(error.message).to.include("AlreadyApproved");
    }
  });

  it("Executes proposal when threshold is met", async () => {
    const [proposalPda] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("proposal"),
        multisigPda.toBuffer(),
        Buffer.from([0, 0, 0, 0, 0, 0, 0, 0]), // proposal count 0
      ],
      program.programId
    );

    // Approve with third signer to meet threshold (2 approvals needed)
    await program.methods
      .approveProposal()
      .accounts({
        proposal: proposalPda,
        multisig: multisigPda,
        approver: signer3.publicKey,
      })
      .signers([signer3])
      .rpc();

    // Execute the proposal
    await program.methods
      .executeProposal()
      .accounts({
        proposal: proposalPda,
        multisig: multisigPda,
        multisigSigner: multisigPda,
      })
      .rpc();

    const proposalAccount = await program.account.proposal.fetch(proposalPda);
    expect(proposalAccount.executed).to.be.true;
  });

  it("Prevents execution without sufficient approvals", async () => {
    // Create a new proposal
    const instructions = [
      {
        programId: SystemProgram.programId,
        accounts: [
          { pubkey: multisigPda, isSigner: false },
          { pubkey: submitter.publicKey, isSigner: false },
        ],
        data: Buffer.from([]),
      },
    ];

    const [proposalPda] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("proposal"),
        multisigPda.toBuffer(),
        Buffer.from([1, 0, 0, 0, 0, 0, 0, 0]), // proposal count 1
      ],
      program.programId
    );

    await program.methods
      .submitProposal(instructions, 0)
      .accounts({
        proposal: proposalPda,
        multisig: multisigPda,
        submitter: signer1.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([signer1])
      .rpc();

    // Try to execute without sufficient approvals
    try {
      await program.methods
        .executeProposal()
        .accounts({
          proposal: proposalPda,
          multisig: multisigPda,
          multisigSigner: multisigPda,
        })
        .rpc();
      
      expect.fail("Should have thrown an error for insufficient approvals");
    } catch (error) {
      expect(error.message).to.include("InsufficientApprovals");
    }
  });
});
