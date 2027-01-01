#[test_only]
module river_market::market_tests;
use river_market::market::{Self,Issuer,Lot,Listing,Delivered};
use 0xf22da9a24ad027cccb5f2d496cbe91de953d363513db08a3a734d361c7c17503::LOFI::LOFI;
use sui::test_scenario as ts;
use sui::coin::{Self,Coin};

fun start(): ts::Scenario {
 let mut s=ts::begin(@0x1);
 market::setup(s.ctx());
 s.next_tx(@0x1);
 let mut cap=s.take_from_sender<Issuer>();
 market::issue(&mut cap,10,@0x2,0,1,s.ctx());
 ts::return_to_sender(&s,cap);
 s.next_tx(@0x2);
 let lot=s.take_from_sender<Lot>();
 market::list(lot,5000000000,s.ctx());
 s
}
fun pay(s:&mut ts::Scenario,buyer:address,amount:u64){
 s.next_tx(buyer);
 let listing=s.take_shared<Listing>();
 let payment=coin::mint_for_testing<LOFI>(amount,s.ctx());
 market::buy(listing,payment,s.ctx())
}
#[test]
fun sale(){
 let mut s=start();
 pay(&mut s,@0x3,5000000000);
 s.next_tx(@0x2);
 let funds=s.take_from_sender<Coin<LOFI>>();
 assert!(coin::burn_for_testing(funds)==5000000000);
 s.next_tx(@0x3);
 let receipt=s.take_from_sender<Delivered>();
 market::use_one(receipt,s.ctx());
 s.next_tx(@0x3);
 assert!(!s.has_most_recent_for_sender<Delivered>());
 s.end();
}
#[test]
fun cancel(){
 let mut s=start();
 s.next_tx(@0x2);
 let item=s.take_shared<Listing>();
 market::cancel(item,s.ctx());
 s.next_tx(@0x2);
 assert!(s.has_most_recent_for_sender<Lot>());
 s.end();
}
#[test,expected_failure(abort_code=4,location=river_market::market)]
fun self_buy(){let mut s=start();pay(&mut s,@0x2,5000000000);s.end();}
#[test,expected_failure(abort_code=5,location=river_market::market)]
fun short_payment(){let mut s=start();pay(&mut s,@0x3,1);s.end();}
#[test,expected_failure(abort_code=3,location=river_market::market)]
fun bad_cancel(){
 let mut s=start();s.next_tx(@0x3);
 let item=s.take_shared<Listing>();
 market::cancel(item,s.ctx());
 s.end();
}

#[test]
fun bid(){
 let mut s=start();
 s.next_tx(@0x3);
 market::order(0,coin::mint_for_testing<LOFI>(15,s.ctx()),s.ctx());
 s.next_tx(@0x2);
 market::cancel(s.take_shared<Listing>(),s.ctx());
 s.next_tx(@0x2);
 market::fill(s.take_shared<market::Order<LOFI>>(),s.take_from_sender<Lot>(),s.ctx());
 s.next_tx(@0x2);
 assert!(coin::burn_for_testing(s.take_from_sender<Coin<LOFI>>())==15);
 s.next_tx(@0x3);
 assert!(s.has_most_recent_for_sender<Delivered>());
 s.end();
}
#[test]
fun cancel_bid(){
 let mut s=start();
 s.next_tx(@0x3);
 market::order(1,coin::mint_for_testing<LOFI>(20,s.ctx()),s.ctx());
 s.next_tx(@0x3);
 market::refund(s.take_shared<market::Order<LOFI>>(),s.ctx());
 s.next_tx(@0x3);
 assert!(coin::burn_for_testing(s.take_from_sender<Coin<LOFI>>())==20);
 s.end();
}

#[test,expected_failure(abort_code=9,location=river_market::market)]
fun wrong_coin(){
 let mut s=start();s.next_tx(@0x3);
 market::order(1,coin::mint_for_testing<sui::sui::SUI>(15,s.ctx()),s.ctx());
 s.end();
}
#[test,expected_failure(abort_code=9,location=river_market::market)]
fun wrong_payment(){
 let mut s=start();s.next_tx(@0x3);
 market::buy(s.take_shared<Listing>(),coin::mint_for_testing<sui::sui::SUI>(5000000000,s.ctx()),s.ctx());
 s.end();
}
