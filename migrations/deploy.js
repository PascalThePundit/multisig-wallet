const { Connection, Keypair, PublicKey } = require("@solana/web3.js");
const { Program, AnchorProvider, web3, BN } = require("@coral-xyz/anchor");
const fs = require("fs");
const path = require("path");

// Load the program ID from the generated IDL
const idl = require("../target/idl/multisig_wallet.json");
const programId = new PublicKey(idl.metadata.address);

async function deploy() {
  // Connect to cluster
  const connection = new Connection("http://localhost:8899", "confirmed");
  
  // Load the keypair from the default location
  const keypairPath = path.join(process.env.HOME, ".config/solana/id.json");
  const secretKey = JSON.parse(fs.readFileSync(keypairPath, "utf8"));
  const wallet = Keypair.fromSecretKey(new Uint8Array(secretKey));
  
  const provider = new AnchorProvider(connection, new web3.Wallet(wallet), {
    commitment: "confirmed",
  });
  
  const program = new Program(idl, programId, provider);
  
  console.log("Program deployed successfully!");
  console.log("Program ID:", programId.toString());
  console.log("Wallet:", wallet.publicKey.toString());
  
  return { program, wallet };
}

if (require.main === module) {
  deploy().catch(console.error);
}

module.exports = { deploy };
