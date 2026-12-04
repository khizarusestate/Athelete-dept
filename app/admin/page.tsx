"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, Box, ChartNoAxesCombined,
  ChevronDown, CircleDollarSign, ClipboardList, CreditCard, Download,
  Eye, Filter, LayoutDashboard, LogOut, Menu, Package, Plus, Search,
  Settings, ShieldCheck, ShoppingBag, ShoppingCart, SlidersHorizontal,
  Tag, Trash2, TrendingUp, Truck, Users, X, Pencil, Check, AlertTriangle,
  Star, MoreHorizontal
} from "lucide-react";
import Link from "next/link";
import { products as initialProducts, formatPrice } from "../lib/products";

type Product = { slug:string; name:string; category:string; price:number; stock:number; status:"Active"|"Draft"; image:string; tag:string };
type Order = { id:string; customer:string; date:string; amount:number; status:"Pending"|"Processing"|"Shipped"|"Delivered"|"Cancelled"; payment:"Paid"|"COD"|"Unpaid" };
type Section = "Overview"|"Products"|"Orders"|"Customers"|"Inventory"|"Reviews"|"Discounts"|"Settings";

const seedProducts:Product[] = initialProducts.map(p=>({...p,stock:p.inStock?18:0,status:"Active"}));
const seedOrders:Order[] = [
 {id:"AD-1048",customer:"Hamza Ali",date:"04 Dec 2026",amount:28500,status:"Processing",payment:"COD"},
 {id:"AD-1047",customer:"Usman Raza",date:"03 Dec 2026",amount:8900,status:"Pending",payment:"Unpaid"},
 {id:"AD-1046",customer:"Areeba Khan",date:"03 Dec 2026",amount:23700,status:"Shipped",payment:"Paid"},
 {id:"AD-1045",customer:"Bilal Ahmed",date:"02 Dec 2026",amount:4200,status:"Delivered",payment:"Paid"},
];
const nav:{name:Section;icon:any}[]=[
 {name:"Overview",icon:LayoutDashboard},{name:"Products",icon:Package},{name:"Orders",icon:ShoppingBag},
 {name:"Customers",icon:Users},{name:"Inventory",icon:Box},{name:"Reviews",icon:Star},
 {name:"Discounts",icon:Tag},{name:"Settings",icon:Settings}
];
const money=(n:number)=>"Rs. "+n.toLocaleString("en-PK");
const statusClass=(s:string)=>s.toLowerCase();

export default function AdminDashboard(){
 const [section,setSection]=useState<Section>("Overview");
 const [mobileNav,setMobileNav]=useState(false);
 const [query,setQuery]=useState("");
 const [products,setProducts]=useState<Product[]>(seedProducts);
 const [orders,setOrders]=useState<Order[]>(seedOrders);
 const [editing,setEditing]=useState<Product|null>(null);
 const [showForm,setShowForm]=useState(false);
 const [toast,setToast]=useState("");
 const [filter,setFilter]=useState("All");
 const [settings,setSettings]=useState({store:"Athletic Dept",email:"hello@athleticdept.pk",phone:"+92 300 0000000",shipping:250,freeShipping:5000,returns:7});
 useEffect(()=>{try{const p=localStorage.getItem("ad-admin-products");if(p)setProducts(JSON.parse(p));const o=localStorage.getItem("ad-admin-orders");if(o)setOrders(JSON.parse(o));const s=localStorage.getItem("ad-admin-settings");if(s)setSettings(JSON.parse(s));}catch{}},[]);
 const persistProducts=(v:Product[])=>{setProducts(v);localStorage.setItem("ad-admin-products",JSON.stringify(v));};
 const persistOrders=(v:Order[])=>{setOrders(v);localStorage.setItem("ad-admin-orders",JSON.stringify(v));};
 const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(""),2600)};
 const revenue=orders.filter(o=>o.payment==="Paid"||o.payment==="COD").reduce((a,o)=>a+o.amount,0);
 const filteredProducts=useMemo(()=>products.filter(p=>(p.name+" "+p.category).toLowerCase().includes(query.toLowerCase())&&(filter==="All"||p.category===filter)),[products,query,filter]);
 const updateOrder=(id:string,status:Order["status"])=>{persistOrders(orders.map(o=>o.id===id?{...o,status}:o));notify("Order status updated");};
 const saveProduct=(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();const fd=new FormData(e.currentTarget);const item:Product={slug:String(fd.get("slug")||"").trim().toLowerCase().replace(/[^a-z0-9]+/g,"-"),name:String(fd.get("name")),category:String(fd.get("category")),price:Number(fd.get("price")),stock:Number(fd.get("stock")),status:fd.get("status") as Product["status"],image:String(fd.get("image")),tag:String(fd.get("tag")||"Featured")};if(!item.name||!item.slug||!item.price){notify("Please complete required fields");return;}const next=editing?products.map(p=>p.slug===editing.slug?item:p):[item,...products];persistProducts(next);setShowForm(false);setEditing(null);notify(editing?"Product updated":"Product added");};
 const startEdit=(p:Product)=>{setEditing(p);setShowForm(true)};
 const addNew=()=>{setEditing(null);setShowForm(true)};
 const deleteProduct=(slug:string)=>{if(!confirm("Delete this product from the admin catalogue?"))return;persistProducts(products.filter(p=>p.slug!==slug));notify("Product removed from admin catalogue");};
 const exportOrders=()=>{const csv=["Order,Customer,Date,Amount,Status,Payment",...orders.map(o=>[o.id,o.customer,o.date,o.amount,o.status,o.payment].join(","))].join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="athletic-dept-orders.csv";a.click();URL.revokeObjectURL(a.href);};
 const saveSettings=()=>{localStorage.setItem("ad-admin-settings",JSON.stringify(settings));notify("Store settings saved on this browser");};
 return <main className="adm-shell">
  <aside className={`adm-sidebar ${mobileNav?"mobile-open":""}`}>
   <Link href="/" className="adm-brand"><span className="adm-brand-mark">A</span><span><b>ATHLETIC</b><b>DEPT.</b><small>CONTROL CENTER</small></span></Link>
   <div className="adm-nav-label">WORKSPACE</div>
   <nav>{nav.map(({name,icon:Icon})=><button key={name} className={section===name?"active":""} onClick={()=>{setSection(name);setMobileNav(false)}}><Icon size={17}/><span>{name}</span>{name==="Orders"&&<i>{orders.filter(o=>o.status==="Pending").length}</i>}</button>)}</nav>
   <div className="adm-sidebar-bottom"><div className="adm-user"><span>AD</span><div><b>Store Admin</b><small>Administrator</small></div><MoreHorizontal size={17}/></div><Link href="/admin-gate"><LogOut size={16}/> Exit portal</Link></div>
  </aside>
  {mobileNav&&<button className="adm-scrim" aria-label="Close menu" onClick={()=>setMobileNav(false)}/>}
  <section className="adm-main">
   <header className="adm-topbar"><button className="adm-mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button><div className="adm-breadcrumb">ATHLETIC DEPT <span>/</span> <b>{section.toUpperCase()}</b></div><div className="adm-top-actions"><span className="adm-live"><i/> STORE CONTROL</span><button className="adm-icon-btn" aria-label="Notifications"><Bell size={18}/><i/></button><div className="adm-avatar">AD</div></div></header>
   <div className="adm-content">
    {section==="Overview"&&<>
     <div className="adm-page-heading"><div><span className="adm-eyebrow">THURSDAY / 04 DECEMBER 2026</span><h1>Good day, <em>Admin.</em></h1><p>Here’s what’s happening with your store today.</p></div><button className="adm-outline-btn" onClick={()=>notify("Dashboard refreshed")}><Activity size={15}/> Refresh overview</button></div>
     <div className="adm-stat-grid">
      {[{label:"TOTAL REVENUE",value:money(revenue),change:"+12.8%",icon:CircleDollarSign},{label:"TOTAL ORDERS",value:String(orders.length),change:"+8.2%",icon:ShoppingCart},{label:"ACTIVE PRODUCTS",value:String(products.filter(p=>p.status==="Active").length),change:"Catalogue",icon:Package},{label:"CUSTOMERS",value:String(new Set(orders.map(o=>o.customer)).size),change:"From orders",icon:Users}].map(s=><article className="adm-stat" key={s.label}><div className="adm-stat-top"><span>{s.label}</span><s.icon size={18}/></div><strong>{s.value}</strong><small><TrendingUp size={13}/>{s.change} <i>vs last period</i></small></article>)}
     </div>
     <div className="adm-overview-grid"><article className="adm-panel adm-revenue"><div className="adm-panel-head"><div><span className="adm-eyebrow">PERFORMANCE</span><h2>Revenue overview</h2></div><span className="adm-period">ALL ORDERS</span></div><div className="adm-revenue-total">{money(revenue)} <span><ArrowUpRight size={14}/> Store snapshot</span></div><div className="adm-chart">{[28,43,36,61,48,73,56,86,67,94,72,100].map((v,i)=><div key={i} className="adm-bar-wrap"><i style={{height:v+"%"}}/><small>{["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][i]}</small></div>)}</div><p className="adm-chart-note">Illustrative monthly trend — connect real order data to enable live analytics.</p></article>
      <article className="adm-panel adm-quick"><div className="adm-panel-head"><div><span className="adm-eyebrow">SHORTCUTS</span><h2>Quick actions</h2></div></div><button onClick={addNew}><Plus/> Add new product <ArrowUpRight/></button><button onClick={()=>setSection("Orders")}><ClipboardList/> Manage orders <ArrowUpRight/></button><button onClick={()=>setSection("Inventory")}><Box/> Check inventory <ArrowUpRight/></button><button onClick={()=>setSection("Settings")}><Settings/> Store settings <ArrowUpRight/></button></article></div>
     <article className="adm-panel adm-table-panel"><div className="adm-panel-head"><div><span className="adm-eyebrow">LATEST ACTIVITY</span><h2>Recent orders</h2></div><button className="adm-text-btn" onClick={()=>setSection("Orders")}>View all <ArrowUpRight size={15}/></button></div><OrderTable orders={orders.slice(0,4)} onStatus={updateOrder}/></article>
     <div className="adm-alert-row"><div><AlertTriangle/><span><b>Inventory attention</b><small>{products.filter(p=>p.stock<=5).length} products are running low on stock.</small></span></div><button onClick={()=>setSection("Inventory")}>Review inventory <ArrowUpRight size={15}/></button></div>
    </>}
    {section==="Products"&&<><div className="adm-page-heading"><div><span className="adm-eyebrow">CATALOGUE MANAGEMENT</span><h1>Your <em>products.</em></h1><p>Add, update and organize your sports equipment.</p></div><button className="adm-primary-btn" onClick={addNew}><Plus size={17}/> Add product</button></div><div className="adm-toolbar"><div className="adm-search"><Search size={17}/><input placeholder="Search products..." value={query} onChange={e=>setQuery(e.target.value)}/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Cricket</option><option>Football</option><option>Hockey</option></select><span>{filteredProducts.length} PRODUCTS</span></div><div className="adm-product-grid">{filteredProducts.map(p=><article className="adm-product" key={p.slug}><div className="adm-product-image"><img src={p.image} alt={p.name}/><span className={p.status==="Active"?"good":"muted"}>{p.status}</span><button onClick={()=>deleteProduct(p.slug)} aria-label="Delete product"><Trash2 size={15}/></button></div><div className="adm-product-body"><small>{p.category.toUpperCase()} / {p.tag}</small><h3>{p.name}</h3><div><b>{money(p.price)}</b><span>{p.stock} in stock</span></div><button onClick={()=>startEdit(p)}><Pencil size={14}/> Edit product</button></div></article>)}</div></>}
    {section==="Orders"&&<><div className="adm-page-heading"><div><span className="adm-eyebrow">FULFILMENT CENTER</span><h1>Order <em>management.</em></h1><p>Track purchases, payment and delivery progress.</p></div><button className="adm-outline-btn" onClick={exportOrders}><Download size={15}/> Export CSV</button></div><div className="adm-toolbar"><div className="adm-search"><Search size={17}/><input placeholder="Search order or customer..." value={query} onChange={e=>setQuery(e.target.value)}/></div><span>{orders.length} ORDERS</span></div><div className="adm-panel adm-table-panel"><OrderTable orders={orders.filter(o=>(o.id+" "+o.customer).toLowerCase().includes(query.toLowerCase()))} onStatus={updateOrder}/></div></>}
    {section==="Customers"&&<><div className="adm-page-heading"><div><span className="adm-eyebrow">CUSTOMER DIRECTORY</span><h1>Your <em>customers.</em></h1><p>Guest customers are listed from submitted orders. No customer accounts required.</p></div></div><div className="adm-panel adm-table-panel"><div className="adm-panel-head"><h2>Customer records</h2><span className="adm-period">GUEST CHECKOUT</span></div><div className="adm-table-scroll"><table className="adm-table"><thead><tr><th>CUSTOMER</th><th>ORDERS</th><th>TOTAL SPEND</th><th>LAST ORDER</th></tr></thead><tbody>{Array.from(new Set(orders.map(o=>o.customer))).map(n=>{const list=orders.filter(o=>o.customer===n);return <tr key={n}><td><b>{n}</b><small>Guest customer</small></td><td>{list.length}</td><td>{money(list.reduce((a,o)=>a+o.amount,0))}</td><td>{list[0].date}</td></tr>})}</tbody></table></div></div></>}
    {section==="Inventory"&&<><div className="adm-page-heading"><div><span className="adm-eyebrow">STOCK CONTROL</span><h1>Inventory <em>watch.</em></h1><p>Monitor stock levels and identify products that need replenishment.</p></div></div><div className="adm-panel adm-table-panel"><div className="adm-table-scroll"><table className="adm-table"><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>STOCK</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{products.map(p=><tr key={p.slug}><td><b>{p.name}</b><small>{p.slug}</small></td><td>{p.category}</td><td><b>{p.stock}</b> units</td><td><span className={`adm-pill ${p.stock<=5?"warning":"good"}`}>{p.stock<=5?"Low stock":"In stock"}</span></td><td><button className="adm-small-btn" onClick={()=>startEdit(p)}>Update stock</button></td></tr>)}</tbody></table></div></div></>}
    {section==="Reviews"&&<><div className="adm-page-heading"><div><span className="adm-eyebrow">CUSTOMER VOICE</span><h1>Reviews & <em>ratings.</em></h1><p>Customer feedback moderation will appear here when reviews are connected.</p></div></div><EmptyState icon={Star} title="No reviews connected yet" detail="Once product reviews are enabled on the storefront, ratings and moderation actions will appear here."/></>}
    {section==="Discounts"&&<><div className="adm-page-heading"><div><span className="adm-eyebrow">PROMOTIONS</span><h1>Offers & <em>discounts.</em></h1><p>Prepare promotional codes for your store.</p></div><button className="adm-primary-btn" onClick={()=>notify("Coupon creation will be enabled with the commerce backend")}><Plus size={17}/> Create coupon</button></div><EmptyState icon={Tag} title="No active discount codes" detail="Coupon creation and validation will be connected with checkout in the commerce backend."/></>}
    {section==="Settings"&&<><div className="adm-page-heading"><div><span className="adm-eyebrow">STORE CONFIGURATION</span><h1>Store <em>settings.</em></h1><p>Manage your public store details and delivery defaults.</p></div><button className="adm-primary-btn" onClick={saveSettings}><Check size={16}/> Save settings</button></div><div className="adm-panel adm-settings"><label>STORE NAME<input value={settings.store} onChange={e=>setSettings({...settings,store:e.target.value})}/></label><label>CONTACT EMAIL<input value={settings.email} onChange={e=>setSettings({...settings,email:e.target.value})}/></label><label>WHATSAPP / PHONE<input value={settings.phone} onChange={e=>setSettings({...settings,phone:e.target.value})}/></label><label>STANDARD SHIPPING (PKR)<input type="number" value={settings.shipping} onChange={e=>setSettings({...settings,shipping:Number(e.target.value)})}/></label><label>FREE SHIPPING ABOVE (PKR)<input type="number" value={settings.freeShipping} onChange={e=>setSettings({...settings,freeShipping:Number(e.target.value)})}/></label><label>RETURN WINDOW (DAYS)<input type="number" value={settings.returns} onChange={e=>setSettings({...settings,returns:Number(e.target.value)})}/></label></div></>}
   </div>
  </section>
  {showForm&&<div className="adm-modal-back" onMouseDown={e=>{if(e.target===e.currentTarget){setShowForm(false);setEditing(null)}}}><form className="adm-modal" onSubmit={saveProduct}><div className="adm-modal-head"><div><span className="adm-eyebrow">CATALOGUE EDITOR</span><h2>{editing?"Edit product":"Add product"}</h2></div><button type="button" onClick={()=>{setShowForm(false);setEditing(null)}}><X/></button></div><label>PRODUCT NAME<input name="name" required defaultValue={editing?.name}/></label><label>SLUG<input name="slug" required defaultValue={editing?.slug}/></label><div className="adm-form-row"><label>CATEGORY<select name="category" defaultValue={editing?.category||"Cricket"}><option>Cricket</option><option>Football</option><option>Hockey</option></select></label><label>PRICE (PKR)<input name="price" type="number" min="1" required defaultValue={editing?.price}/></label></div><div className="adm-form-row"><label>STOCK<input name="stock" type="number" min="0" required defaultValue={editing?.stock??0}/></label><label>STATUS<select name="status" defaultValue={editing?.status||"Active"}><option>Active</option><option>Draft</option></select></label></div><label>IMAGE URL<input name="image" type="url" required defaultValue={editing?.image}/></label><label>PRODUCT TAG<input name="tag" defaultValue={editing?.tag||"Featured"}/></label><button className="adm-primary-btn" type="submit"><Check size={16}/> {editing?"Save changes":"Create product"}</button></form></div>}
  {toast&&<div className="adm-toast"><Check size={16}/>{toast}</div>}
 </main>
}

function OrderTable({orders,onStatus}:{orders:Order[];onStatus:(id:string,status:Order["status"])=>void}){
 return <div className="adm-table-scroll"><table className="adm-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>TOTAL</th><th>PAYMENT</th><th>STATUS</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td><b>{o.id}</b></td><td>{o.customer}</td><td>{o.date}</td><td><b>{money(o.amount)}</b></td><td><span className={`adm-pill ${o.payment.toLowerCase()}`}>{o.payment}</span></td><td><select className={`adm-status-select ${statusClass(o.status)}`} value={o.status} onChange={e=>onStatus(o.id,e.target.value as Order["status"])}>{["Pending","Processing","Shipped","Delivered","Cancelled"].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}{orders.length===0&&<tr><td colSpan={6} className="adm-empty-cell">No orders found.</td></tr>}</tbody></table></div>
}
function EmptyState({icon:Icon,title,detail}:{icon:any;title:string;detail:string}){return <div className="adm-empty"><Icon size={27}/><h2>{title}</h2><p>{detail}</p></div>}
