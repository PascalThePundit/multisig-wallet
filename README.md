 Multisig Wallet Smart Contract

A secure, production-grade multisig wallet smart contract built with Anchor framework for Solana blockchain.

 Features

 Core Functionality
- **Multisig Wallet Initialization**: Create wallets with N signers and threshold T
- **Transaction Proposals**: Submit proposals with optional expiration
- **Approval System**: Signers can approve proposals (prevents duplicates)
- **Execution Logic**: Execute only when threshold is met
- **Configuration Updates**: Update signers/threshold with unanimous approval

 Security Features
- **Duplicate Approval Prevention**: Each signer can only approve once
- **Replay Attack Protection**: Proposals can only be executed once
- **Expiration Support**: Proposals can expire automatically
- **Access Control**: Only authorized signers can perform actions
- **Input Validation**: Comprehensive validation for all inputs

 Account Structures

 Multisig Account
```rust
pub struct Multisig {
    pub authority: Pubkey,        // Authority that can update config
    pub threshold: u8,            // Required approvals to execute
    pub signers: Vec<Pubkey>,     // List of authorized signers
    pub proposal_count: u64,      // Total proposals created
    pub bump: u8,                 // PDA bump seed
}
```

 Proposal Account
```rust
pub struct Proposal {
    pub multisig: Pubkey,         // Associated multisig wallet
    pub submitter: Pubkey,        // Proposal submitter
    pub instructions: Vec<Instruction>, // Instructions to execute
    pub expires_at: i64,          // Expiration timestamp (0 = no expiration)
    pub approved: Vec<Pubkey>,    // List of approved signers
    pub executed: bool,           // Execution status
    pub bump: u8,                 // PDA bump seed
}
```

 Instructions

 1. Initialize Multisig Wallet
```typescript
await program.methods
  .initialize(threshold, signers)
  .accounts({
    multisig: multisigPda,
    authority: authority.publicKey,
    systemProgram: SystemProgram.programId,
  })
  .signers([authority])
  .rpc();
```

 2. Submit Proposal
```typescript
await program.methods
  .submitProposal(instructions, expiresAt)
  .accounts({
    proposal: proposalPda,
    multisig: multisigPda,
    submitter: submitter.publicKey,
    systemProgram: SystemProgram.programId,
  })
  .signers([submitter])
  .rpc();
```

 3. Approve Proposal
```typescript
await program.methods
  .approveProposal()
  .accounts({
    proposal: proposalPda,
    multisig: multisigPda,
    approver: approver.publicKey,
  })
  .signers([approver])
  .rpc();
```

 4. Execute Proposal
```typescript
await program.methods
  .executeProposal()
  .accounts({
    proposal: proposalPda,
    multisig: multisigPda,
    multisigSigner: multisigPda,
  })
  .rpc();
```

 Development

 Prerequisites
- Rust 1.70+
- Solana CLI 1.47+
- Anchor CLI 0.31+
- Node.js 18+

 Setup
```bash
# Clone the repository
git clone <repository-url>
cd multisig-wallet2

# Install dependencies
npm install

# Build the program
anchor build

# Run tests
anchor test
```

### Testing
```bash
# Run all tests
anchor test

# Run specific test
anchor test --skip-lint
```

 Security Considerations

 Access Control
- Only authorized signers can submit and approve proposals
- Multisig authority can update configuration
- PDA-based account creation prevents unauthorized access

 Replay Protection
- Proposals can only be executed once
- Expiration timestamps prevent stale proposals
- Unique proposal IDs prevent replay attacks

 Input Validation
- Threshold must be > 0 and <= number of signers
- No duplicate signers allowed
- No zero pubkeys allowed
- Maximum 32 signers per wallet

 Error Handling

The contract includes comprehensive error handling:

- `InvalidThreshold`: Threshold validation failed
- `NoSigners`: No signers provided
- `TooManySigners`: Exceeds maximum signer limit
- `InvalidSigner`: Zero pubkey or invalid signer
- `DuplicateSigner`: Duplicate signer found
- `NotASigner`: Account is not authorized
- `ProposalAlreadyExecuted`: Proposal already executed
- `ProposalExpired`: Proposal has expired
- `AlreadyApproved`: Signer already approved
- `InsufficientApprovals`: Not enough approvals
- `InvalidExpiration`: Invalid expiration time

 Deployment

 Local Development
```bash
# Start local validator
solana-test-validator

# Deploy to localnet
anchor deploy
```

 Devnet/Testnet
```bash
# Set cluster
solana config set --url devnet

# Deploy
anchor deploy
```

 Mainnet
```bash
# Set cluster
solana config set --url mainnet-beta

# Deploy (ensure proper testing first)
anchor deploy
```

 Program ID

- **Localnet**: `GX75deKvTNRLrFEgQXaFcsnZsuvCinWQcLNTGdZYU5hu`
- **Devnet**: Update in `Anchor.toml` after deployment
- **Mainnet**: Update in `Anchor.toml` after deployment

 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

 License

This project is licensed under the MIT License - see the LICENSE file for details.

 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the test files for usage examples

---

**Built for Codigo x Superteam Nigeria DevQuest Bounty**
