# Quick Start Guide

## 5-Minute Setup

```bash
# 1. Clone and setup
git clone <repo>
cd multisig-wallet2
npm install

# 2. Build and test
anchor build
anchor test

# 3. Deploy
anchor deploy
```

## First Multisig Wallet

```typescript
// Initialize wallet
await program.methods
  .initialize(2, [signer1, signer2, signer3])
  .accounts({...})
  .rpc();

// Submit proposal
await program.methods
  .submitProposal(instructions, 0)
  .accounts({...})
  .rpc();
```
