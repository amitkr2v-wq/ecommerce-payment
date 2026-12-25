import { useEffect, useMemo, useState } from "react";
const API = import.meta.env.VITE_API_URL || "http://localhost:5001";
export default function App(){
 const [products,setProducts]=useState([]),[cart,setCart]=useState({}),[status,setStatus]=useState("");
 useEffect(()=>{fetch(`${API}/api/products`).then(r=>r.json()).then(setProducts).catch(()=>setStatus("Could not load products. Is the API running?"));},[]);
 const total=useMemo(()=>products.reduce((s,p)=>s+p.price*(cart[p.id]||0),0),[products,cart]);
 const rupees=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(n/100);
 function change(id,delta){setCart(c=>({...c,[id]:Math.max(0,Math.min(10,(c[id]||0)+delta))}));}
 async function checkout(){
  setStatus("Creating secure payment order…");
  try{
   const items=Object.entries(cart).filter(([,qty])=>qty>0).map(([id,qty])=>({id,qty}));
   const orderRes=await fetch(`${API}/api/orders`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items})});
   const order=await orderRes.json();if(!orderRes.ok)throw new Error(order.error||"Could not create order");
   if(!window.Razorpay)throw new Error("Razorpay checkout script did not load. Refresh and try again.");
   const checkout=new window.Razorpay({key:order.keyId,amount:order.amount,currency:order.currency,name:"Campus Store",description:"Demo purchase",order_id:order.orderId,
    handler:async response=>{
     const verify=await fetch(`${API}/api/verify-payment`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(response)});
     const result=await verify.json();setStatus(result.verified?"Payment signature verified. Demo order complete!":"Payment verification failed.");if(result.verified)setCart({});
    },
    modal:{ondismiss:()=>setStatus("Payment window closed.")}});
   checkout.open();setStatus("");
  }catch(e){setStatus(e.message);}
 }
 return <main><header><h1>Campus Store</h1><p>Simple demo shop with Razorpay test checkout</p></header>
 <div className="layout"><section className="products">{products.map(p=><article className="product" key={p.id}><div className="emoji">🛍️</div><h2>{p.name}</h2><p>{p.description}</p><strong>{rupees(p.price)}</strong><div className="qty"><button onClick={()=>change(p.id,-1)}>−</button><span>{cart[p.id]||0}</span><button onClick={()=>change(p.id,1)}>+</button></div></article>)}</section>
 <aside><h2>Your cart</h2>{products.filter(p=>cart[p.id]).map(p=><p key={p.id}>{p.name} × {cart[p.id]} <b>{rupees(p.price*cart[p.id])}</b></p>)}<hr/><h3>Total: {rupees(total)}</h3><button disabled={!total} onClick={checkout}>Pay securely</button><small>Use Razorpay test mode credentials only during development.</small></aside></div>
 {status&&<p className="status">{status}</p>}
 </main>;
}
