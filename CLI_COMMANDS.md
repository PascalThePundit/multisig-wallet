# CLI Commands for Multisig Wallet

## Development Commands

### 1. Project Setup
```bash
# Navigate to project
cd multisig-wallet2

# Install dependencies
npm install

# Build the program
anchor build
```

### 2. Testing
```bash
# Run all tests
anchor test

# Run tests with specific flags
anchor test --skip-lint

# Run tests with verbose output
anchor test --skip-lint --verbose
```

### 3. Deployment
```bash
# Deploy to localnet
anchor deploy

# Deploy to devnet
solana config set --url devnet
anchor deploy

# Deploy to mainnet
solana config set --url mainnet-beta
anchor deploy
```

### 4. Program Management
```bash
# Get program ID
solana address -k target/deploy/multisig_wallet-keypair.json

# Update program ID in Anchor.toml
# Replace the program ID in Anchor.toml with the output above

# Verify program deployment
solana program show <PROGRAM_ID>
```

### 5. Account Management
```bash
# Create new keypair
solana-keygen new

# Set default keypair
solana config set --keypair ~/.config/solana/id.json

# Check balance
solana balance

# Airdrop SOL (devnet only)
solana airdrop 2
```

### 6. Network Management
```bash
# Start local validator
solana-test-validator

# Check cluster
solana cluster-version

# Set cluster
solana config set --url <CLUSTER_URL>
```

## Cluster URLs
- **Localnet**: http://localhost:8899
- **Devnet**: https://api.devnet.solana.com
- **Testnet**: https://api.testnet.solana.com
- **Mainnet**: https://api.mainnet-beta.solana.com

## Common Issues and Solutions

### Build Issues
```bash
# Clear build cache
rm -rf target/
anchor build

# Update dependencies
cargo update
anchor build
```

### Test Issues
```bash
# Reset local validator
pkill -f solana-test-validator
solana-test-validator

# Clear test accounts
solana config set --url localhost
```

### Deployment Issues
```bash
# Check program size
solana program show <PROGRAM_ID>

# Upgrade program
anchor upgrade <PROGRAM_ID> target/deploy/multisig_wallet.so
```
