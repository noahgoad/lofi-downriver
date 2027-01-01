module river_market::market;

use sui::coin::{Self,Coin};
use sui::event;
// Only the original LOFI coin can settle trades, including escrowed bids.
fun check_currency<T>() {
 let t=std::type_name::with_original_ids<T>().into_string();
 assert!(t.as_bytes()==&b"f22da9a24ad027cccb5f2d496cbe91de953d363513db08a3a734d361c7c17503::LOFI::LOFI",9);
}

public struct Issuer has key {id: UID, issued: sui::table::Table<u64,bool>}
public struct Lot has key, store {id: UID, kind: u8, qty: u64}
public struct Listing has key {id: UID, seller: address, price: u64, lot: Lot}
public struct Delivered has key {id: UID, kind: u8, qty: u64}
public struct Trade has copy, drop {listing: ID, seller: address, buyer: address, price: u64, kind: u8, qty: u64}
public struct Used has copy, drop {owner: address,kind:u8,receipt:ID}

fun init(ctx: &mut TxContext) {
 transfer::transfer(Issuer{id:object::new(ctx),issued:sui::table::new(ctx)},ctx.sender());
}
public fun issue(cap:&mut Issuer,run:u64,owner:address,kind:u8,qty:u64,ctx:&mut TxContext){
 assert!(owner!=@0x0 && kind < 18 && qty > 0 && qty <= 3,1);
 sui::table::add(&mut cap.issued,run,true);
 transfer::transfer(Lot{id:object::new(ctx),kind,qty},owner);
}
public fun list(lot:Lot,price:u64,ctx:&mut TxContext){
 assert!(price>0,2);
 transfer::share_object(Listing{id:object::new(ctx),seller:ctx.sender(),price,lot});
}
public fun cancel(listing:Listing,ctx:&mut TxContext){
 let Listing{id,seller,lot,price:_}=listing;
 assert!(seller==ctx.sender(),3);
 id.delete();transfer::transfer(lot,seller);
}
public fun buy<T>(listing:Listing,payment:Coin<T>,ctx:&mut TxContext){
 check_currency<T>();
 let listing_id=object::id(&listing);
 let Listing{id,seller,price,lot}=listing;
 let buyer=ctx.sender();
 assert!(buyer!=seller,4);
 assert!(coin::value(&payment)==price,5);
 let Lot{id:lot_id,kind,qty}=lot;
 lot_id.delete();id.delete();
 transfer::public_transfer(payment,seller);
 transfer::transfer(Delivered{id:object::new(ctx),kind,qty},buyer);
 event::emit(Trade{listing:listing_id,seller,buyer,price,kind,qty});
}
public fun use_one(mut receipt:Delivered,ctx:&mut TxContext){
 assert!(receipt.qty>0,6);
 event::emit(Used{owner:ctx.sender(),kind:receipt.kind,receipt:object::id(&receipt)});
 receipt.qty=receipt.qty-1;
 if(receipt.qty==0){let Delivered{id,kind:_,qty:_}=receipt;id.delete()}
 else transfer::transfer(receipt,ctx.sender())
}
#[test_only]
public fun setup(ctx:&mut TxContext){init(ctx)}


public struct Order<phantom T> has key {id: UID, buyer: address, kind: u8, price: u64, payment: Coin<T>}
public fun order<T>(kind:u8,payment:Coin<T>,ctx:&mut TxContext){
 check_currency<T>();
 let price=coin::value(&payment);
 assert!(kind < 18 && price>0,7);
 transfer::share_object(Order{id:object::new(ctx),buyer:ctx.sender(),kind,price,payment});
}
public fun refund<T>(bid:Order<T>,ctx:&mut TxContext){
 let Order{id,buyer,kind:_,price:_,payment}=bid;
 assert!(buyer==ctx.sender(),3);
 id.delete();
 transfer::public_transfer(payment,buyer);
}
public fun fill<T>(bid:Order<T>,lot:Lot,ctx:&mut TxContext){
 let listing=object::id(&bid);
 let Order{id,buyer,kind,price,payment}=bid;
 let seller=ctx.sender();
 assert!(seller!=buyer,4);
 let Lot{id:lot_id,kind:item,qty}=lot;
 assert!(item==kind && qty==1,8);
 lot_id.delete();
 id.delete();
 transfer::public_transfer(payment,seller);
 transfer::transfer(Delivered{id:object::new(ctx),kind,qty},buyer);
 event::emit(Trade{listing,seller,buyer,price,kind,qty});
}
