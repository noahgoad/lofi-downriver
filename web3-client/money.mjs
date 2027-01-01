export const coinType='0xf22da9a24ad027cccb5f2d496cbe91de953d363513db08a3a734d361c7c17503::LOFI::LOFI'
const unit=1000000000n
export function format(v){
 const n=BigInt(v)
 return String(n/unit)+(n%unit?'.'+String(n%unit).padStart(9,'0').replace(/0+$/,''):'')
}
export function amount(p){
 if(!/^(0|[1-9]\d{0,10})(\.\d{1,9})?$/.test(String(p)))throw Error('Use up to 9 decimal places.')
 const [a,b='']=String(p).split('.'),n=BigInt(a)*unit+BigInt(b.padEnd(9,'0'))
 if(n<=0n||n>18446744073709551615n)throw Error('Invalid LOFI price.')
 return n
}
