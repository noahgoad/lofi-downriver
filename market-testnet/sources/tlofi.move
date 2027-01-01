module river_market::tlofi;
use sui::coin;
public struct TLOFI has drop {}
#[allow(deprecated_usage)]
fun init(witness:TLOFI,ctx:&mut TxContext){
 let (mut cap,meta)=coin::create_currency(witness,9,b"tLOFI",b"Test LOFI",b"Sui testnet only. No monetary value.",option::none(),ctx);
 transfer::public_freeze_object(meta);
 coin::mint_and_transfer(&mut cap,1000000000000,ctx.sender(),ctx);
 transfer::public_transfer(cap,ctx.sender());
}
