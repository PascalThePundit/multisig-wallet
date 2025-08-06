use anchor_lang::prelude::*;

declare_id!("GX75deKvTNRLrFEgQXaFcsnZsuvCinWQcLNTGdZYU5hu");

#[program]
pub mod multisig_wallet {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, threshold: u64, signers: Vec<Pubkey>) -> Result<()> {
        let wallet = &mut ctx.accounts.wallet;
        wallet.threshold = threshold;
        wallet.signers = signers;
        wallet.nonce = ctx.bumps.multisig_signer;

        // Validate multisig_signer PDA
        let expected_pda = Pubkey::find_program_address(&[ctx.accounts.wallet.key().as_ref()], ctx.program_id).0;
        if ctx.accounts.multisig_signer.key() != expected_pda {
            return Err(ProgramError::InvalidAccountData.into());
        }
        Ok(())
    }
}

#[account]
pub struct MultisigWallet {
    pub threshold: u64,
    pub signers: Vec<Pubkey>,
    pub nonce: u8,
    /// CHECK: This is a PDA validated in the program logic.
    pub multisig_signer: AccountInfo<'info>,
}

#[derive(Accounts)]
#[instruction(threshold: u64, signers: Vec<Pubkey>)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = payer,
        space = 8 + 8 + 4 + signers.len() * 32 + 1 + 32,
        seeds = [wallet.key().as_ref()],
        bump
    )]
    pub wallet: Account<'info, MultisigWallet>,
    /// CHECK: This is a PDA derived from the wallet key.
    pub multisig_signer: AccountInfo<'info>,
    #[account(mut)]
    pub payer: Signer<'info>,
    pub system_program: Program<'info, System>,
}