'use strict';
/* HomeHive Appliances — original fictional appliance store. Accounts, carts,
   orders, bookings and registered appliances live in this browser only. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const money=n=>'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('hh_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem('hh_'+k,JSON.stringify(v))}};
function hashPw(pw,salt){let h1=5381,h2=52711;const s=salt+'::'+pw;for(let i=0;i<s.length;i++){h1=((h1*33)^s.charCodeAt(i))>>>0;h2=((h2*31)+s.charCodeAt(i))>>>0}return h1.toString(16)+'-'+h2.toString(16)}
const CATS=['Refrigeration','Laundry','Cooking','Dishwashers','Climate','Floor Care','Kitchen Essentials','Home Comfort'];
const CATIMG={'Refrigeration':'6508357','Laundry':'19846385','Cooking':'8175344','Dishwashers':'3829549','Climate':'7060811','Floor Care':'6197053','Kitchen Essentials':'5825347','Home Comfort':'5202911'};
/* id,name,brand,cat,price,was,rating,reviews,stock,energy,spec,img,noise,warrantyYears,desc,features */
const RAW=[
[1,'ArcticLine French-Door Fridge 540L','NordCool','Refrigeration',1299,1599,4.8,1243,14,'A++','540L · 91×70×178cm','6508357','38 dB',5,'A family-size French-door fridge with a convertible middle drawer, humidity-controlled crisper and a door alarm that actually helps.','Frost-free twin cooling;Convertible drawer −3°C to 5°C;LED tower lighting;Door-open alarm'],
[2,'NordCool Built-In Fridge 310L','NordCool','Refrigeration',849,999,4.6,687,9,'A+','310L · 54×55×177cm','5418581','36 dB',5,'A quiet built-in fridge-freezer that disappears behind your cabinet doors and sips power while it works.','Fully integrated hinge;Fresh-zone drawer;Reversible door;Holiday mode'],
[3,'LumaHome Side-by-Side Fridge 610L','LumaHome','Refrigeration',1499,0,4.7,932,7,'A++','610L · 91×72×179cm','6956124','39 dB',7,'Ice and water through the door, a plumbed filter with a six-month reminder, and shelves that swallow a weekly shop whole.','Ice & water dispenser;Plumbed filter;Metal-cool interior;Child lock'],
[4,'NordCool Compact Fridge 120L','NordCool','Refrigeration',329,399,4.5,459,26,'A+','120L · 50×56×85cm','7535073','37 dB',3,'The studio-flat and office hero: a proper freezer box, adjustable shelves and a reversible door.','16L freezer box;Adjustable glass shelves;Reversible door;Low-noise compressor'],
[5,'EcoWash Front-Load Washer 10kg','EcoWash','Laundry',749,899,4.9,2108,18,'A+++','10kg · 1400rpm','19846385','47 dB',10,'Steam hygiene, auto-dosing and a 15-minute quick wash that genuinely cleans a full load of everyday clothes.','Steam hygiene cycle;Auto-dose detergent;15-min quick wash;10-year motor warranty'],
[6,'EcoWash Washer-Dryer 9/6kg','EcoWash','Laundry',999,1199,4.6,845,11,'A++','9kg wash · 6kg dry','4700611','48 dB',10,'Wash and dry a family load in one drum, with sensor drying that stops at cupboard-dry instead of baking your shirts.','Sensor dry;Wash & dry 60-min programme;Anti-allergy steam;Delay start 24h'],
[7,'LumaHome Heat-Pump Dryer 9kg','LumaHome','Laundry',679,0,4.7,731,13,'A+++','9kg · heat pump','7282795','64 dB',5,'Heat-pump drying at half the running cost, with a reverse tumble that keeps sheets from balling up.','Heat-pump efficiency;Reverse tumble;Wrinkle-guard 120min;Drain kit included'],
[8,'EcoWash Stacked Laundry Pair','EcoWash','Laundry',1399,1649,4.8,512,6,'A+++','10kg washer + 9kg dryer','3935334','47 dB',10,'A matched washer and heat-pump dryer with the stacking kit, anti-vibration pads and one tidy footprint.','Stacking kit included;Matched controls;Anti-vibration pads;Single delivery & install'],
[9,'HeatCraft Induction Range Cooker 90cm','HeatCraft','Cooking',1799,2099,4.9,1104,5,'A+','90cm · 5 zones · 2 ovens','8175344','—',5,'Five induction zones, two fan ovens and a glide-out grill — the range cooker that makes Sunday lunch feel easy.','5 induction zones;Twin fan ovens;Pyrolytic clean;Bridge zone for griddles'],
[10,'HeatCraft Built-In Oven 71L','HeatCraft','Cooking',649,779,4.7,1540,21,'A+','71L · pyrolytic','8180060','—',5,'Steam-assist baking, a food probe that stops at exactly medium-rare, and pyrolytic cleaning for the aftermath.','Steam assist;Food probe;Pyrolytic clean;Soft-close door'],
[11,'HeatCraft Induction Hob 60cm','HeatCraft','Cooking',549,0,4.6,998,17,'A','60cm · 4 zones','6755621','—',5,'Four responsive zones with pan detection, a keep-warm setting and a child lock that survives curious toddlers.','Pan detection;Keep-warm 65°C;Child lock;Timer per zone'],
[12,'LumaHome Countertop Microwave 25L','LumaHome','Cooking',149,189,4.5,1765,34,'B','25L · 900W · grill','4686822','—',2,'A 25-litre microwave with a proper grill, defrost-by-weight and a mute button for midnight reheats.','900W + 1000W grill;Defrost by weight;Mute button;Easy-clean enamel'],
[13,'HeatCraft Air Fryer Oven 12L','HeatCraft','Cooking',199,249,4.8,2631,42,'A','12L · 8 programmes','4149025','—',3,'Rotisserie, dehydrator and air-fry in one 12-litre box — chips for four without heating the whole kitchen.','Rotisserie spit;Dehydrate mode;Viewing window;Dishwasher-safe tray'],
[14,'EcoWash Dishwasher 15-Place','EcoWash','Dishwashers',599,729,4.8,1876,15,'A++','15 place settings · 42dB','3829549','42 dB',5,'A third rack for cutlery, auto-open drying and a 42-decibel wash you can run during dinner.','Third cutlery rack;Auto-open dry;42 dB quiet;Half-load option'],
[15,'EcoWash Slimline Dishwasher 10-Place','EcoWash','Dishwashers',449,0,4.5,623,12,'A+','10 place settings · 45cm','3829560','45 dB',5,'Full-size cleaning in a 45cm slot, with fold-down tines for roasting trays and a quick 58-minute cycle.','45cm slimline;58-min quick wash;Fold-down tines;Delay start'],
[16,'LumaHome Countertop Dishwasher 6-Place','LumaHome','Dishwashers',299,359,4.4,512,19,'A','6 place settings','3829555','49 dB',3,'No plumbing? The 5-litre tank feeds a full countertop wash — renters and small kitchens, rejoice.','5L water tank;No plumbing needed;6 place settings;Fruit-wash mode'],
[17,'AirPure Split Air Conditioner 12000 BTU','AirPure','Climate',899,1099,4.8,1243,10,'A++','12000 BTU · heat & cool','7060811','19 dB',7,'Whisper-quiet inverter cooling and heating with Wi-Fi control and a self-cleaning coil.','Inverter compressor;Wi-Fi app control;19 dB sleep mode;Self-clean coil'],
[18,'AirPure Portable AC 9000 BTU','AirPure','Climate',449,549,4.4,845,23,'A','9000 BTU · portable','7046165','52 dB',3,'Roll it where the heat is: dehumidifier, fan and cooler in one, with a window kit in the box.','3-in-1 cool/dry/fan;Window kit included;24h timer;Remote control'],
[19,'AirPure Ceiling Fan 132cm with Light','AirPure','Climate',229,0,4.6,731,16,'A+','132cm · DC motor','11438372','28 dB',5,'A silent DC-motor ceiling fan with a dimmable light and a winter reverse mode that pushes warm air back down.','DC motor;Dimmable LED;Winter reverse;Remote included'],
[20,'LumaHome Tower Heater & Fan','LumaHome','Climate',119,149,4.5,998,38,'—','2000W ceramic','8089160','40 dB',2,'Ceramic heat in winter, a cool breeze in summer, and tip-over protection for peace of mind.','Heat & fan modes;Tip-over switch;Oscillation;Thermostat control'],
[21,'CleanNest Cordless Stick Vacuum','CleanNest','Floor Care',299,379,4.7,2108,29,'—','60-min runtime','6197053','72 dB',3,'Sixty minutes of fade-free suction, a laser dust head and a wall dock that charges while it stores.','60-min runtime;Laser dust head;HEPA filtration;Wall dock included'],
[22,'CleanNest Robot Vacuum & Mop','CleanNest','Floor Care',499,649,4.6,1320,14,'—','LiDAR mapping','8566427','65 dB',3,'LiDAR mapping, room-by-room schedules and a mop that lifts itself over your rugs.','LiDAR mapping;Auto mop lift;App + voice control;Self-empty base ready'],
[23,'CleanNest Cylinder Vacuum Pet','CleanNest','Floor Care',189,229,4.6,845,25,'A','900W · pet turbo head','4792773','68 dB',3,'A pet-hair turbo head, 11-metre reach and a sealed HEPA system that keeps allergens where they belong.','Pet turbo head;11m reach;Sealed HEPA;Bagless 2.5L bin'],
[24,'CleanNest Wet & Dry Floor Washer','CleanNest','Floor Care',349,0,4.5,459,12,'—','35-min runtime','9462149','70 dB',2,'Vacuums and mops in one pass, then self-cleans its roller on the dock. Muddy paw prints, handled.','Vacuum + mop;Self-cleaning dock;Edge-to-edge roller;35-min runtime'],
[25,'BrewNest Espresso Machine 15-Bar','BrewNest','Kitchen Essentials',349,429,4.8,1765,20,'—','15-bar pump','5825347','—',3,'Café pressure, a proper steam wand and a 58mm portafilter — flat whites at home, finally.','15-bar pump;Steam wand;58mm portafilter;Cup warmer'],
[26,'BrewNest Bean-to-Cup Coffee Machine','BrewNest','Kitchen Essentials',599,749,4.7,932,9,'—','1.8L tank · grinder','6032796','—',3,'One-touch cappuccinos with a ceramic grinder, auto-rinse and a milk carafe that lives in the fridge door.','Ceramic grinder;One-touch milk drinks;Auto-rinse;Removable milk carafe'],
[27,'LumaHome High-Speed Blender 1800W','LumaHome','Kitchen Essentials',129,169,4.7,1540,31,'—','1800W · 1.8L jug','6802632','—',3,'Crushes ice, blends hot soup and cleans itself with a drop of soap and warm water.','1800W motor;Hot-soup programme;Self-clean cycle;BPA-free jug'],
[28,'LumaHome Personal Blender Duo','LumaHome','Kitchen Essentials',59,79,4.5,1243,47,'—','600ml × 2 bottles','7936983','—',2,'Blend, swap the lid, go. Two 600ml bottles and a motor that laughs at frozen mango.','2 travel bottles;Frozen-fruit ready;One-button blend;Dishwasher-safe parts'],
[29,'HeatCraft Stand Mixer 6.5L','HeatCraft','Kitchen Essentials',279,349,4.9,1104,15,'—','6.5L · 1200W','6996341','—',5,'A die-cast stand mixer with a 6.5-litre bowl, pasta-roller port and the torque for triple bread dough.','6.5L steel bowl;10 speeds;Attachment port;Splash guard'],
[30,'BrewNest 2-Slice Toaster Pro','BrewNest','Kitchen Essentials',69,89,4.6,687,39,'—','Extra-wide slots','5825406','—',2,'Extra-wide slots for bagels, a peek-and-lift lever and browning that is the same every single morning.','Bagel mode;Peek & lift;7 browning levels;Crumb tray'],
[31,'LumaHome Steam Iron 3000W','LumaHome','Home Comfort',79,99,4.6,998,33,'—','3000W · 240g steam shot','5202911','—',2,'A 240-gram steam shot, anti-drip soleplate and auto shut-off — shirts done in half the passes.','240g steam shot;Anti-drip;Auto shut-off;Ceramic soleplate'],
[32,'LumaHome Ionic Hair Dryer','LumaHome','Home Comfort',89,119,4.7,845,28,'—','110,000rpm motor','12405527','59 dB',2,'A high-speed ionic dryer that dries long hair in minutes without the frizz or the arm ache.','110k rpm motor;Ionic anti-frizz;Magnetic nozzles;Cool-shot button']];
const PRODUCTS=RAW.map(r=>({id:r[0],name:r[1],brand:r[2],cat:r[3],price:r[4],was:r[5],rating:r[6],reviews:r[7],stock:r[8],energy:r[9],spec:r[10],img:r[11],noise:r[12],warranty:r[13],desc:r[14],features:r[15].split(';')}));
const byId=id=>PRODUCTS.find(p=>p.id===Number(id));
const FINISHES=[['Stainless Steel',0],['Matte Black',40],['Cream',25],['Graphite',40]];
const PLANS=[['Included warranty',0],['+2 years HiveCare',79],['+4 years HiveCare & accidental',149]];
const PROMOS={'HIVE10':.10,'HOME15':.15,'WELCOME5':.05};
const STORES=[['HomeHive Narail Flagship','College Road, Narail Sadar','Open daily 9am–9pm','6956124'],['HomeHive Khulna','KDA Avenue, Khulna','Open daily 9am–9pm','6636316'],['HomeHive Dhaka Studio','Mirpur Road, Dhaka','Open daily 10am–10pm','7214338'],['HomeHive Chattogram','Agrabad, Chattogram','Open daily 9am–9pm','7005292']];
const REVIEWS=[['Farhana R.',5,'Delivery crew levelled it, connected everything and took the old one away. Exactly as described.'],['Tanvir H.',5,'Energy bill dropped in the first month. The controls took five minutes to learn.'],['Sharmin A.',4,'Solid build and quieter than our old model. Wish the cable were a touch longer.'],['Arif C.',5,'Booked installation at checkout and the engineer texted before arriving. Flawless.']];
let toastTimer;
function toast(msg,err){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.className='toast'+(err?' err':'');t.textContent=msg;requestAnimationFrame(()=>t.classList.add('show'));clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3400)}
function stars(r){const f=Math.round(r);return '★'.repeat(f)+'☆'.repeat(5-f)}
const user=()=>store.get('session',null);
const cart=()=>store.get('cart',[]);
const wish=()=>store.get('wish',[]);
const compare=()=>store.get('compare',[]);
function applyTheme(){document.documentElement.dataset.theme=store.get('theme','light')}
function toggleTheme(){store.set('theme',store.get('theme','light')==='dark'?'light':'dark');applyTheme();render()}
function cartCount(){return cart().reduce((a,c)=>a+c.qty,0)}
function header(page){
 const u=user();
 const links=[['index.html','Home','home'],['shop.html','Shop','shop'],['bundles.html','Bundles','bundles'],['services.html','Services','services'],['about.html','About','about'],['faq.html','FAQ','faq'],['contact.html','Contact','contact']];
 return `<div class="topbar">Winter Home Event — up to <b>25% off</b> large appliances · Free delivery & installation over $499 · Code <b>HIVE10</b> for 10% off</div>
 <header class="site"><div class="wrap hrow">
 <a class="logo" href="index.html"><span class="hex">⬢</span><span>Home<span>Hive</span><small>Appliances</small></span></a>
 <nav class="main">${links.map(l=>`<a href="${l[0]}" class="${page===l[2]?'on':''}">${l[1]}</a>`).join('')}</nav>
 <div class="hacts">
 <button class="iconbtn" onclick="toggleTheme()" title="Theme">${store.get('theme','light')==='dark'?'☀ Light':'☾ Dark'}</button>
 <a class="iconbtn" href="dashboard.html">♥<b>${wish().length}</b></a>
 <button class="iconbtn" onclick="openCart()">🛒 Cart<b>${cartCount()}</b></button>
 ${u?`<a class="btn small" href="dashboard.html">${esc(u.name.split(' ')[0])}</a><button class="iconbtn" onclick="logout()">Log out</button>`:`<a class="btn small" href="login.html">Log in</a>`}
 </div></div></header>`;
}
function footer(){
 return `<footer class="site"><div class="wrap"><div class="cols">
 <div><a class="logo" style="color:#fff" href="index.html"><span class="hex">⬢</span><span>Home<span style="color:var(--honey2)">Hive</span></span></a>
 <p style="opacity:.85">Appliances for real homes since 2016 — honest energy ratings, installation included on large appliances, and engineers who show up when they say they will.</p>
 <p>📞 09612-345678<br>✉️ hello@homehive.example</p></div>
 <div><h4>Shop</h4>${CATS.slice(0,6).map(c=>`<a href="shop.html?cat=${encodeURIComponent(c)}">${c}</a>`).join('')}</div>
 <div><h4>Services</h4><a href="services.html">Installation</a><a href="services.html">Repair booking</a><a href="services.html">Annual maintenance</a><a href="bundles.html">Room bundles</a><a href="dashboard.html">Register appliance</a></div>
 <div><h4>Company</h4><a href="about.html">About us</a><a href="contact.html">Contact & stores</a><a href="faq.html">FAQ</a><a href="signup.html">Create account</a><a href="dashboard.html">My dashboard</a></div>
 </div>
 <form onsubmit="return subscribe(event)" style="display:flex;gap:10px;flex-wrap:wrap;padding-bottom:26px">
 <input type="email" id="nl-email" placeholder="Email for price-drop alerts" style="max-width:360px" required>
 <button class="btn honey" type="submit">Get alerts</button><span id="nl-msg" style="align-self:center"></span></form>
 <div class="copy"><span>© 2026 HomeHive Appliances. All prices include VAT.</span><span>Free delivery over $499 · 30-day returns · 0% finance available</span></div>
 </div></footer>
 <div class="scrim" id="scrim" onclick="closeCart()"></div><aside class="drawer" id="drawer"></aside>
 <div class="modal" id="modal"><div class="box" id="modal-box"></div></div>`;
}
function subscribe(e){e.preventDefault();const em=$('#nl-email').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('Please enter a valid email address.',1);return false}
 const list=store.get('newsletter',[]);if(!list.includes(em))list.push(em);store.set('newsletter',list);
 $('#nl-msg').textContent='✓ Subscribed — price-drop alerts are on.';toast('Subscribed to price-drop alerts.');return false}
function logout(){store.set('session',null);toast('Logged out. See you soon!');setTimeout(()=>location.href='index.html',500)}
function prodCard(p){
 const w=wish().includes(p.id),c=compare().includes(p.id);
 return `<article class="prod"><a class="ph" href="product.html?id=${p.id}"><img src="images/${p.img}.jpg" alt="${esc(p.name)}" loading="lazy">
 ${p.was?`<span class="badge">Save ${money(p.was-p.price)}</span>`:''}<span class="badge energy">${p.energy}</span></a>
 <div class="bd"><span class="brand">${p.brand} · ${p.cat}</span>
 <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
 <div class="meta"><span class="stars">${stars(p.rating)}</span> ${p.rating} (${p.reviews.toLocaleString()} reviews)</div>
 <div class="meta">${p.spec} · ${p.stock>0?`<span style="color:var(--green);font-weight:700">${p.stock} in stock</span>`:'<span style="color:var(--red);font-weight:700">Out of stock</span>'}</div>
 <div class="price">${money(p.price)}${p.was?`<s>${money(p.was)}</s>`:''}</div>
 <div class="monthly">or ${money(p.price/24)}/mo · 24 months 0% finance</div>
 <div class="acts"><button class="btn small" onclick="addToCart(${p.id})" ${p.stock?'':'disabled'}>Add to cart</button>
 <button class="chipbtn ${w?'on':''}" onclick="toggleWish(${p.id})">${w?'♥ Saved':'♡ Save'}</button>
 <button class="chipbtn ${c?'on':''}" onclick="toggleCompare(${p.id})">${c?'✓ Comparing':'Compare'}</button></div>
 </div></article>`;
}
function addToCart(id,opts){
 const p=byId(id);if(!p||!p.stock){toast('Sorry, that model is out of stock.',1);return}
 opts=opts||{};const finish=opts.finish||'Stainless Steel',plan=opts.plan||'Included warranty',install=!!opts.install,qty=opts.qty||1;
 const fDelta=(FINISHES.find(f=>f[0]===finish)||[0,0])[1],pDelta=(PLANS.find(f=>f[0]===plan)||[0,0])[1];
 const key=[id,finish,plan,install].join('|');const c=cart();const ex=c.find(x=>x.key===key);
 if(ex)ex.qty+=qty;else c.push({key,id,finish,plan,install,qty,unit:p.price+fDelta+pDelta+(install?49:0)});
 store.set('cart',c);toast(p.name+' added to cart.');renderChrome();openCart();
}
function toggleWish(id){let w=wish();const on=w.includes(id);w=on?w.filter(x=>x!==id):[...w,id];store.set('wish',w);toast(on?'Removed from wishlist.':'Saved to your wishlist.');render()}
function toggleCompare(id){let c=compare();if(c.includes(id))c=c.filter(x=>x!==id);else{if(c.length>=3){toast('Compare holds up to 3 appliances — remove one first.',1);return}c.push(id)}store.set('compare',c);render()}
function cartTotals(){
 const c=cart();const sub=c.reduce((a,x)=>a+x.unit*x.qty,0);
 const promo=store.get('promo',null);const disc=promo&&PROMOS[promo]?sub*PROMOS[promo]:0;
 const delivery=sub===0?0:(sub-disc>=499?0:39);
 return {sub,disc,delivery,total:sub-disc+delivery,promo};
}
function openCart(){
 const c=cart(),t=cartTotals();
 $('#drawer').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Your cart (${cartCount()})</h2><button class="iconbtn" onclick="closeCart()">✕</button></div>
 ${c.length?c.map(x=>{const p=byId(x.id);return `<div class="citem"><img src="images/${p.img}.jpg" alt=""><div style="flex:1"><b>${esc(p.name)}</b>
 <div class="meta">${x.finish} · ${x.plan}${x.install?' · Installation booked':''}</div>
 <div class="qty"><button onclick="cartQty('${x.key}',-1)">−</button><b>${x.qty}</b><button onclick="cartQty('${x.key}',1)">+</button>
 <button class="chipbtn" onclick="cartRemove('${x.key}')">Remove</button></div></div><b>${money(x.unit*x.qty)}</b></div>`}).join('')
 +`<div style="display:flex;gap:8px;margin:16px 0"><input type="text" id="promo" placeholder="Promo code (try HIVE10)" value="${t.promo||''}"><button class="btn small" onclick="applyPromo()">Apply</button></div>
 <div class="totrow"><span>Subtotal</span><span>${money(t.sub)}</span></div>
 ${t.disc?`<div class="totrow" style="color:var(--green)"><span>Promo ${t.promo}</span><span>−${money(t.disc)}</span></div>`:''}
 <div class="totrow"><span>Delivery</span><span>${t.delivery?money(t.delivery):'FREE'}</span></div>
 ${t.delivery?`<p class="meta">Add ${money(499-(t.sub-t.disc))} more for free delivery & installation.</p>`:'<p class="meta" style="color:var(--green);font-weight:700">✓ Free delivery unlocked</p>'}
 <div class="totrow grand"><span>Total</span><span>${money(t.total)}</span></div>
 <p class="meta">or ${money(t.total/24)}/month over 24 months at 0% finance</p>
 <a class="btn honey" style="display:block;text-align:center" href="checkout.html">Go to checkout</a>`
 :`<p class="lead">Your cart is empty.</p><a class="btn" href="shop.html">Browse appliances</a>`}`;
 $('#drawer').classList.add('open');$('#scrim').classList.add('open');
}
function closeCart(){$('#drawer')?.classList.remove('open');$('#scrim')?.classList.remove('open')}
function cartQty(key,d){let c=cart();const it=c.find(x=>x.key===key);if(it){it.qty+=d;if(it.qty<1)c=c.filter(x=>x.key!==key)}store.set('cart',c);renderChrome();openCart()}
function cartRemove(key){store.set('cart',cart().filter(x=>x.key!==key));renderChrome();openCart();toast('Removed from cart.')}
function applyPromo(){const code=$('#promo').value.trim().toUpperCase();if(PROMOS[code]){store.set('promo',code);toast('Promo '+code+' applied — '+Math.round(PROMOS[code]*100)+'% off.')}else{store.set('promo',null);toast('That promo code is not valid.',1)}openCart()}
function compareBar(){
 const c=compare();if(!c.length)return'';
 return `<div class="comparebar"><span>Comparing: ${c.map(id=>esc(byId(id).name.split(' ').slice(0,3).join(' '))).join(' · ')}</span>
 <button class="btn small honey" onclick="showCompare()" ${c.length<2?'disabled':''}>Compare now</button>
 <button class="chipbtn" onclick="store.set('compare',[]);render()">Clear</button></div>`;
}
function showCompare(){
 const ps=compare().map(byId);
 const rows=[['Price',p=>money(p.price)],['Energy rating',p=>p.energy],['Specification',p=>p.spec],['Noise',p=>p.noise],['Warranty',p=>p.warranty+' years'],['Rating',p=>p.rating+' ★ ('+p.reviews.toLocaleString()+')'],['Stock',p=>p.stock+' available'],['Monthly (24mo 0%)',p=>money(p.price/24)]];
 $('#modal-box').innerHTML=`<div style="display:flex;justify-content:space-between"><h2>Side-by-side comparison</h2><button class="iconbtn" onclick="closeModal()">✕</button></div>
 <div class="tablewrap"><table class="spec"><tr><th></th>${ps.map(p=>`<td><img src="images/${p.img}.jpg" style="height:110px;width:100%;object-fit:cover;border-radius:10px"><b>${esc(p.name)}</b></td>`).join('')}</tr>
 ${rows.map(r=>`<tr><th>${r[0]}</th>${ps.map(p=>`<td>${r[1](p)}</td>`).join('')}</tr>`).join('')}
 <tr><th></th>${ps.map(p=>`<td><button class="btn small" onclick="closeModal();addToCart(${p.id})">Add to cart</button></td>`).join('')}</tr></table></div>`;
 $('#modal').classList.add('open');
}
function closeModal(){$('#modal').classList.remove('open')}
function renderChrome(){const page=document.body.dataset.page;$('#hdr').innerHTML=header(page);$('#ftr').innerHTML=footer()}

/* ---------- Pages ---------- */
function pageHome(){
 const deals=[...PRODUCTS].filter(p=>p.was).sort((a,b)=>(b.was-b.price)-(a.was-a.price)).slice(0,4);
 const best=[...PRODUCTS].sort((a,b)=>b.reviews-a.reviews).slice(0,4);
 return `<div class="hero"><img src="images/6956124.jpg" alt="Modern kitchen fitted by HomeHive">
 <div class="inner"><div class="wrap"><div class="panel">
 <span class="eyebrow">HomeHive Appliances</span>
 <h1>The right appliance, fitted properly, first time.</h1>
 <p class="lead">32 energy-rated appliances with honest running costs, free delivery and installation over $499, and engineers who text before they arrive.</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn honey" href="shop.html">Shop appliances</a><a class="btn ghost" href="bundles.html">Build a room bundle</a></div>
 <p class="meta" style="margin-top:14px">★★★★★ 4.8 from 18,240 verified reviews · 30-day returns · 0% finance</p>
 </div></div></div></div>
 <div class="wrap"><div class="stats">
 <div class="stat"><b>32</b><span>appliances in range</span></div>
 <div class="stat"><b>48h</b><span>average delivery</span></div>
 <div class="stat"><b>12,400+</b><span>installations completed</span></div>
 <div class="stat"><b>A+++</b><span>best energy ratings</span></div></div></div>
 <section><div class="wrap"><div class="sec-head"><div><span class="eyebrow">Shop by room</span><h2>Every corner of the home</h2></div><a class="btn ghost small" href="shop.html">View all 32 →</a></div>
 <div class="grid g4">${CATS.map(c=>`<a class="catcard" href="shop.html?cat=${encodeURIComponent(c)}"><img src="images/${CATIMG[c]}.jpg" alt="${c}"><span class="lbl"><b>${c}</b><span>${PRODUCTS.filter(p=>p.cat===c).length} models · from ${money(Math.min(...PRODUCTS.filter(p=>p.cat===c).map(p=>p.price)))}</span></span></a>`).join('')}</div></div></section>
 <section style="background:var(--soft)"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">Winter Home Event</span><h2>Biggest savings this week</h2></div><span class="pill">Ends Sunday · code HIVE10 stacks</span></div>
 <div class="grid g4">${deals.map(prodCard).join('')}</div></div></section>
 <section><div class="wrap"><div class="split">
 <div class="pimg"><img src="images/6636316.jpg" alt="HomeHive fitted kitchen"></div>
 <div><span class="eyebrow">Why HomeHive</span><h2>We measure, deliver, fit and take the old one away</h2>
 <p class="lead">A fridge that does not fit through the door is nobody's idea of a good day. Every large appliance includes a free pre-delivery fit check, two-person delivery, connection, levelling and packaging removal.</p>
 <ul style="line-height:2"><li>✓ Free fit check before we ship anything bulky</li><li>✓ Old appliance removal & recycling included over $499</li><li>✓ Price-match promise for 14 days after purchase</li><li>✓ HiveCare warranty plans with next-day engineer visits</li></ul>
 <a class="btn" href="services.html">Book a service</a> <a class="btn ghost" href="about.html">Our story</a></div>
 </div></div></section>
 <section style="padding-top:0"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">Customer favourites</span><h2>Most-reviewed this year</h2></div></div>
 <div class="grid g4">${best.map(prodCard).join('')}</div></div></section>
 <section style="background:var(--teal2);color:#eaf4f0"><div class="wrap"><div class="grid g3">
 ${REVIEWS.slice(0,3).map(r=>`<div><div class="stars" style="font-size:1.2rem">${stars(r[1])}</div><p>“${r[2]}”</p><b>${r[0]}</b> <span style="opacity:.8">· verified buyer</span></div>`).join('')}
 </div></div></section>`;
}
function pageShop(){
 const q=new URLSearchParams(location.search);
 return `<section><div class="wrap">
 <span class="eyebrow">Shop</span><h1>All appliances</h1>
 <p class="lead">Filter by room, brand, energy rating and price. Every model shows its real running-cost class and stock level.</p>
 <div class="filters">
 <div><label class="f" for="f-q">Search</label><input type="text" id="f-q" placeholder="e.g. washer, espresso, robot…" oninput="renderShopList()"></div>
 <div><label class="f" for="f-cat">Category</label><select id="f-cat" onchange="renderShopList()"><option value="">All categories</option>${CATS.map(c=>`<option ${q.get('cat')===c?'selected':''}>${c}</option>`).join('')}</select></div>
 <div><label class="f" for="f-brand">Brand</label><select id="f-brand" onchange="renderShopList()"><option value="">All brands</option>${[...new Set(PRODUCTS.map(p=>p.brand))].map(b=>`<option>${b}</option>`).join('')}</select></div>
 <div><label class="f" for="f-sort">Sort by</label><select id="f-sort" onchange="renderShopList()">
 <option value="featured">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
 <option value="rating">Highest rated</option><option value="saving">Biggest saving</option></select></div>
 <div><label class="f" for="f-energy">Energy rating</label><select id="f-energy" onchange="renderShopList()"><option value="">Any rating</option>${['A+++','A++','A+','A','B'].map(e=>`<option>${e}</option>`).join('')}</select></div>
 <div><label class="f" for="f-max">Max price: <span id="f-max-lbl">$1,800</span></label><input type="range" id="f-max" min="50" max="1800" step="10" value="1800" style="width:100%" oninput="document.getElementById('f-max-lbl').textContent='$'+Number(this.value).toLocaleString();renderShopList()"></div>
 <div><label class="f">Offers</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="f-sale" onchange="renderShopList()"> On sale only</label></div>
 <div style="align-self:end"><button class="btn ghost small" onclick="clearFilters()">Clear all filters</button></div>
 </div>
 <p class="meta" id="shop-count"></p>
 <div class="grid g4" id="shop-grid"></div>
 </div></section>`;
}
function clearFilters(){['f-q'].forEach(i=>document.getElementById(i).value='');['f-cat','f-brand','f-energy'].forEach(i=>document.getElementById(i).value='');document.getElementById('f-sort').value='featured';document.getElementById('f-sale').checked=false;const m=document.getElementById('f-max');m.value=1800;document.getElementById('f-max-lbl').textContent='$1,800';renderShopList()}
function renderShopList(){
 const q=($('#f-q')?.value||'').toLowerCase(),cat=$('#f-cat')?.value,brand=$('#f-brand')?.value,energy=$('#f-energy')?.value,
 sort=$('#f-sort')?.value,max=Number($('#f-max')?.value||1800),sale=$('#f-sale')?.checked;
 let list=PRODUCTS.filter(p=>(!q||(p.name+' '+p.brand+' '+p.cat+' '+p.spec).toLowerCase().includes(q))&&(!cat||p.cat===cat)&&(!brand||p.brand===brand)&&(!energy||p.energy===energy)&&p.price<=max&&(!sale||p.was));
 if(sort==='price-asc')list.sort((a,b)=>a.price-b.price);else if(sort==='price-desc')list.sort((a,b)=>b.price-a.price);
 else if(sort==='rating')list.sort((a,b)=>b.rating-a.rating);else if(sort==='saving')list.sort((a,b)=>(b.was-b.price)-(a.was-a.price));
 $('#shop-count').textContent=list.length+' of '+PRODUCTS.length+' appliances';
 $('#shop-grid').innerHTML=list.length?list.map(prodCard).join(''):`<div class="card" style="grid-column:1/-1;text-align:center"><h3>No appliances match those filters</h3><p class="lead">Try widening the price range or clearing the energy rating.</p><button class="btn" onclick="clearFilters()">Clear filters</button></div>`;
}
let pdState={finish:'Stainless Steel',plan:'Included warranty',install:false,qty:1,img:null};
function pageProduct(){
 const p=byId(new URLSearchParams(location.search).get('id'))||PRODUCTS[0];
 pdState={finish:'Stainless Steel',plan:'Included warranty',install:false,qty:1,img:p.img};
 const gallery=[p.img,...PRODUCTS.filter(x=>x.cat===p.cat&&x.id!==p.id).slice(0,2).map(x=>x.img),'6956124'];
 const related=PRODUCTS.filter(x=>x.cat===p.cat&&x.id!==p.id).slice(0,4);
 const myReviews=store.get('reviews_'+p.id,[]);
 const d=new Date(Date.now()+3*864e5).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
 return `<section><div class="wrap">
 <p class="meta"><a href="shop.html">Shop</a> › <a href="shop.html?cat=${encodeURIComponent(p.cat)}">${p.cat}</a> › ${esc(p.name)}</p>
 <div class="split">
 <div><div class="pimg"><img id="pd-img" src="images/${p.img}.jpg" alt="${esc(p.name)}"></div>
 <div class="thumbs">${gallery.map((g,i)=>`<img src="images/${g}.jpg" class="${i===0?'on':''}" onclick="pdImg(this,'${g}')" alt="">`).join('')}</div></div>
 <div><span class="brand" style="letter-spacing:.18em;text-transform:uppercase;color:var(--teal);font-weight:800;font-size:.78rem">${p.brand} · ${p.cat}</span>
 <h1 style="font-size:2.1rem">${esc(p.name)}</h1>
 <div class="meta"><span class="stars">${stars(p.rating)}</span> ${p.rating} · ${p.reviews.toLocaleString()} reviews · <span class="pill">Energy ${p.energy}</span> <span class="pill">${p.warranty}-year warranty</span></div>
 <p class="lead">${p.desc}</p>
 <ul style="line-height:1.9">${p.features.map(f=>`<li>✓ ${f}</li>`).join('')}</ul>
 <div class="price" style="font-size:1.9rem" id="pd-price">${money(p.price)}${p.was?`<s>${money(p.was)}</s>`:''}</div>
 <p class="monthly" id="pd-monthly">or ${money(p.price/24)}/month · 24 months 0% finance</p>
 <label class="f">Finish</label><div class="opts">${FINISHES.map(f=>`<button class="chipbtn ${f[0]===pdState.finish?'on':''}" onclick="pdOpt('finish','${f[0]}',${p.id},this)">${f[0]}${f[1]?' +'+money(f[1]):''}</button>`).join('')}</div>
 <label class="f">Warranty plan</label><div class="opts">${PLANS.map(f=>`<button class="chipbtn ${f[0]===pdState.plan?'on':''}" onclick="pdOpt('plan','${f[0]}',${p.id},this)">${f[0]}${f[1]?' +'+money(f[1]):''}</button>`).join('')}</div>
 <label style="display:flex;gap:9px;align-items:center;margin:6px 0 14px"><input type="checkbox" id="pd-install" onchange="pdOpt('install',this.checked,${p.id})"> Professional installation & old-appliance removal (+$49, free over $499)</label>
 <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
 <span class="qty"><button onclick="pdQty(-1,${p.id})">−</button><b id="pd-qty">1</b><button onclick="pdQty(1,${p.id})">+</button></span>
 <button class="btn honey" onclick="addToCart(${p.id},{finish:pdState.finish,plan:pdState.plan,install:pdState.install,qty:pdState.qty})" ${p.stock?'':'disabled'}>${p.stock?'Add to cart':'Out of stock'}</button>
 <button class="chipbtn ${wish().includes(p.id)?'on':''}" onclick="toggleWish(${p.id})">${wish().includes(p.id)?'♥ Saved':'♡ Save for later'}</button>
 <button class="chipbtn ${compare().includes(p.id)?'on':''}" onclick="toggleCompare(${p.id})">Compare</button></div>
 <p class="meta" style="margin-top:14px">${p.stock?`<span style="color:var(--green);font-weight:700">● ${p.stock} in stock</span> — order today for delivery by <b>${d}</b>.`:'<span style="color:var(--red);font-weight:700">● Out of stock</span> — join the waitlist from your dashboard.'}<br>
 🚚 Free delivery & installation over $499 · ↩ 30-day returns · 🛡 Price-match for 14 days</p>
 </div></div>
 <div class="grid g2" style="margin-top:44px">
 <div class="card"><h2 style="font-size:1.4rem">Specifications</h2><table class="spec">
 <tr><th>Model</th><td>${esc(p.name)}</td></tr><tr><th>Capacity / size</th><td>${p.spec}</td></tr>
 <tr><th>Energy rating</th><td>${p.energy}</td></tr><tr><th>Noise level</th><td>${p.noise}</td></tr>
 <tr><th>Warranty</th><td>${p.warranty} years parts & labour</td></tr>
 <tr><th>Delivery</th><td>2-person, room of choice, packaging removed</td></tr>
 <tr><th>Returns</th><td>30 days, free collection on large appliances</td></tr></table></div>
 <div class="card"><h2 style="font-size:1.4rem">Owner reviews</h2>
 ${[...myReviews,...REVIEWS].map(r=>`<div class="review"><span class="stars">${stars(r[1])}</span> <b>${esc(r[0])}</b><p style="margin:.3em 0">${esc(r[2])}</p></div>`).join('')}
 <h3 style="margin-top:18px">Write a review</h3>
 <form onsubmit="return addReview(event,${p.id})">
 <label class="f">Your name</label><input type="text" id="rv-name" required maxlength="40">
 <label class="f" style="margin-top:10px">Rating</label><select id="rv-stars"><option value="5">★★★★★ Excellent</option><option value="4">★★★★ Very good</option><option value="3">★★★ Average</option><option value="2">★★ Poor</option><option value="1">★ Very poor</option></select>
 <label class="f" style="margin-top:10px">Review</label><textarea id="rv-text" required maxlength="400" placeholder="How has it been in your home?"></textarea>
 <p class="err" id="rv-err"></p><button class="btn small" type="submit">Publish review</button></form></div>
 </div>
 ${related.length?`<div class="sec-head" style="margin-top:48px"><h2>Pairs well with</h2></div><div class="grid g4">${related.map(prodCard).join('')}</div>`:''}
 </div></section>`;
}
function pdImg(el,g){$('#pd-img').src='images/'+g+'.jpg';$$('.thumbs img').forEach(i=>i.classList.remove('on'));el.classList.add('on')}
function pdTotal(p){return p.price+(FINISHES.find(f=>f[0]===pdState.finish)||[0,0])[1]+(PLANS.find(f=>f[0]===pdState.plan)||[0,0])[1]+(pdState.install?49:0)}
function pdOpt(k,v,id,el){pdState[k]=v;const p=byId(id);const t=pdTotal(p)*pdState.qty;
 $('#pd-price').innerHTML=money(t)+(p.was?`<s>${money(p.was*pdState.qty)}</s>`:'');
 $('#pd-monthly').textContent='or '+money(t/24)+'/month · 24 months 0% finance';
 if(el){[...el.parentNode.children].forEach(c=>c.classList.remove('on'));el.classList.add('on')}}
function pdQty(d,id){pdState.qty=Math.max(1,Math.min(5,pdState.qty+d));$('#pd-qty').textContent=pdState.qty;pdOpt('qty',pdState.qty,id)}
function addReview(e,id){e.preventDefault();const name=$('#rv-name').value.trim(),text=$('#rv-text').value.trim(),s=Number($('#rv-stars').value);
 if(name.length<2||text.length<8){$('#rv-err').textContent='Please add your name and a review of at least 8 characters.';return false}
 const list=store.get('reviews_'+id,[]);list.unshift([name,s,text]);store.set('reviews_'+id,list);toast('Thanks — your review is live.');render();return false}
const BUNDLES=[
 {id:'kitchen',name:'Complete Kitchen Bundle',img:'6956124',ids:[1,10,14,13],blurb:'French-door fridge, steam-assist oven, quiet dishwasher and air-fryer oven — measured, delivered and fitted in one visit.'},
 {id:'laundry',name:'Laundry Room Bundle',img:'3935334',ids:[5,7,31],blurb:'10kg steam washer, heat-pump dryer and a 3000W steam iron. Stacking kit and anti-vibration pads included.'},
 {id:'firsthome',name:'First Home Starter Bundle',img:'6636316',ids:[4,12,30,28,23],blurb:'Everything a first flat needs: compact fridge, microwave, toaster, blender duo and a pet-ready cylinder vacuum.'},
 {id:'coffee',name:'Coffee Corner Bundle',img:'5825347',ids:[25,27,30],blurb:'15-bar espresso machine, high-speed blender and the toaster that never burns bagels.'},
 {id:'clean',name:'Whole-Home Clean Bundle',img:'6197053',ids:[21,22,24],blurb:'Cordless stick, robot vacuum-mop and wet-and-dry floor washer — floors handled on every level.'},
 {id:'climate',name:'Cool & Cosy Bundle',img:'7060811',ids:[17,19,20],blurb:'Inverter split AC, silent ceiling fan and a tower heater-fan for year-round comfort.'}];
function bundlePrice(b){const full=b.ids.reduce((a,id)=>a+byId(id).price,0);const rate=b.ids.length>=5?.18:b.ids.length===4?.15:.12;return{full,rate,total:Math.round(full*(1-rate))}}
function pageBundles(){
 return `<section><div class="wrap"><span class="eyebrow">Room bundles</span><h1>Buy the room, save up to 18%</h1>
 <p class="lead">Curated bundles with one delivery, one installation visit and one warranty start date. Discount applies automatically in the cart.</p>
 <div class="grid g3">${BUNDLES.map(b=>{const pr=bundlePrice(b);return `<article class="prod">
 <a class="ph" href="bundles.html"><img src="images/${b.img}.jpg" alt="${b.name}"><span class="badge">Save ${Math.round(pr.rate*100)}%</span></a>
 <div class="bd"><h3>${b.name}</h3><p class="meta">${b.blurb}</p>
 <ul style="margin:4px 0;padding-left:18px">${b.ids.map(id=>`<li><a href="product.html?id=${id}">${esc(byId(id).name)}</a> — ${money(byId(id).price)}</li>`).join('')}</ul>
 <div class="price">${money(pr.total)}<s>${money(pr.full)}</s></div>
 <div class="monthly">or ${money(pr.total/24)}/month · 24 months 0% finance</div>
 <div class="acts"><button class="btn small honey" onclick="addBundle('${b.id}')">Add bundle to cart</button></div>
 </div></article>`}).join('')}</div>
 <div class="card" style="margin-top:30px"><h2 style="font-size:1.4rem">Build your own bundle</h2>
 <p class="lead">Pick any 3+ appliances in the shop and use code <b>HOME15</b> at checkout for 15% off — or talk to a HomeHive planner for a measured kitchen quote.</p>
 <a class="btn" href="shop.html">Browse appliances</a> <a class="btn ghost" href="contact.html">Talk to a planner</a></div>
 </div></section>`;
}
function addBundle(bid){const b=BUNDLES.find(x=>x.id===bid);const pr=bundlePrice(b);
 b.ids.forEach(id=>{const p=byId(id);const key=[id,'Stainless Steel','Included warranty',true].join('|');const c=cart();const ex=c.find(x=>x.key===key);
 if(ex)ex.qty++;else c.push({key,id,finish:'Stainless Steel',plan:'Included warranty',install:true,qty:1,unit:Math.round(p.price*(1-pr.rate))+49});store.set('cart',c)});
 toast(b.name+' added — '+Math.round(pr.rate*100)+'% bundle saving applied.');renderChrome();openCart()}
const SERVICES=[['Installation & connection',49,'Fridge, washer, oven, dishwasher or AC fitted, levelled and tested.'],['Repair visit & diagnosis',39,'Fixed-fee diagnosis, credited against the repair if you go ahead.'],['Annual maintenance & safety check',59,'Filters, seals, hoses and electrical safety checked and reported.'],['Old appliance removal & recycling',25,'We disconnect, remove and recycle your old appliance responsibly.']];
function pageServices(){
 const tomorrow=new Date(Date.now()+864e5).toISOString().slice(0,10);
 return `<section><div class="wrap"><span class="eyebrow">Services</span><h1>Installation, repair & care</h1>
 <p class="lead">Certified HomeHive engineers, fixed prices agreed before we start, and a text when we're 30 minutes away.</p>
 <div class="grid g4">${SERVICES.map((s,i)=>`<div class="card"><h3>${s[0]}</h3><p class="meta">${s[2]}</p><div class="price">${money(s[1])}</div>
 <button class="btn small" onclick="document.getElementById('sv-type').selectedIndex=${i};document.getElementById('book').scrollIntoView({behavior:'smooth'})">Book this</button></div>`).join('')}</div>
 <div class="grid g2" style="margin-top:30px">
 <div class="card" id="book"><h2 style="font-size:1.4rem">Book an engineer</h2>
 <form onsubmit="return bookService(event)">
 <label class="f">Service</label><select id="sv-type">${SERVICES.map(s=>`<option value="${s[0]}|${s[1]}">${s[0]} — ${money(s[1])}</option>`).join('')}</select>
 <label class="f" style="margin-top:12px">Appliance</label><select id="sv-app">${CATS.map(c=>`<option>${c}</option>`).join('')}<option>Other appliance</option></select>
 <div class="grid g2" style="gap:12px;margin-top:12px"><div><label class="f">Date</label><input type="date" id="sv-date" min="${tomorrow}" value="${tomorrow}" required></div>
 <div><label class="f">Time slot</label><select id="sv-slot"><option>8am–11am</option><option>11am–2pm</option><option>2pm–5pm</option><option>5pm–8pm</option></select></div></div>
 <label class="f" style="margin-top:12px">Your name</label><input type="text" id="sv-name" required maxlength="60" value="${user()?esc(user().name):''}">
 <label class="f" style="margin-top:12px">Phone</label><input type="tel" id="sv-phone" required placeholder="01XXXXXXXXX">
 <label class="f" style="margin-top:12px">Address & notes</label><textarea id="sv-notes" placeholder="House, road, area — and anything the engineer should know (fault codes, access, parking)"></textarea>
 <p class="err" id="sv-err"></p><button class="btn honey" type="submit">Confirm booking</button></form></div>
 <div>
 <div class="card"><h2 style="font-size:1.4rem">Energy savings calculator</h2>
 <p class="meta">See what replacing an old appliance could save each year.</p>
 <label class="f">Old appliance power (watts)</label><input type="number" id="en-old" value="450" min="10" max="5000">
 <label class="f" style="margin-top:12px">New HomeHive model (watts)</label><input type="number" id="en-new" value="150" min="5" max="5000">
 <label class="f" style="margin-top:12px">Hours used per day</label><input type="number" id="en-hours" value="8" min="0.1" max="24" step="0.1">
 <label class="f" style="margin-top:12px">Electricity price ($ per kWh)</label><input type="number" id="en-rate" value="0.28" min="0.01" step="0.01">
 <button class="btn" style="margin-top:16px" onclick="calcEnergy()">Calculate savings</button>
 <div id="en-out" style="margin-top:16px"></div></div>
 <div class="card" style="margin-top:22px"><h3>Finance estimator</h3>
 <label class="f">Amount ($)</label><input type="number" id="fin-amt" value="1299" min="50">
 <label class="f" style="margin-top:12px">Term</label><select id="fin-term"><option value="12">12 months · 0% APR</option><option value="24" selected>24 months · 0% APR</option><option value="36">36 months · 4.9% APR</option></select>
 <button class="btn ghost small" style="margin-top:14px" onclick="calcFinance()">Estimate monthly payment</button>
 <p id="fin-out" style="font-weight:700"></p></div>
 </div></div></div></section>`;
}
function bookService(e){e.preventDefault();
 const [type,price]=$('#sv-type').value.split('|'),app=$('#sv-app').value,date=$('#sv-date').value,slot=$('#sv-slot').value,
 name=$('#sv-name').value.trim(),phone=$('#sv-phone').value.trim(),notes=$('#sv-notes').value.trim();
 if(name.length<2||phone.replace(/\D/g,'').length<10||!date){$('#sv-err').textContent='Please add your name, a valid phone number (10+ digits) and a date.';return false}
 const bookings=store.get('bookings',[]);const ref='HH-SV-'+Math.random().toString(36).slice(2,8).toUpperCase();
 bookings.unshift({ref,type,app,date,slot,name,phone,notes,price:Number(price),status:'Confirmed'});store.set('bookings',bookings);
 toast('Engineer booked — reference '+ref+'. We will text '+phone+' before arrival.');
 $('#book').innerHTML=`<h2 style="font-size:1.4rem">✓ Booking confirmed</h2><p class="lead">${type} for your ${app.toLowerCase()} appliance</p>
 <table class="spec"><tr><th>Reference</th><td><b>${ref}</b></td></tr><tr><th>When</th><td>${date} · ${slot}</td></tr>
 <tr><th>Engineer</th><td>Assigned the evening before — photo & name by text</td></tr><tr><th>Price</th><td>${money(Number(price))} (pay after the visit)</td></tr></table>
 <p style="margin-top:16px"><a class="btn" href="dashboard.html">View in dashboard</a> <a class="btn ghost" href="services.html">Book another</a></p>`;
 return false}
function calcEnergy(){const o=+$('#en-old').value,n=+$('#en-new').value,h=+$('#en-hours').value,r=+$('#en-rate').value;
 if(!(o>0&&n>0&&h>0&&r>0)){$('#en-out').innerHTML='<p class="err">Enter positive numbers in every field.</p>';return}
 const saveKwh=(o-n)/1000*h*365,save$=saveKwh*r;
 $('#en-out').innerHTML=save$>0?`<div class="stat"><b>${money(save$)}/year</b><span>saved · ${Math.round(saveKwh)} kWh less · about ${Math.round(saveKwh*0.42)} kg CO₂ avoided</span></div>
 <p class="meta">Over a 10-year life that's <b>${money(save$*10)}</b> — often more than the price difference between models.</p>`
 :`<p class="err">The new model uses more power at those settings — try a lower-wattage A+++ model from the shop.</p>`}
function calcFinance(){const a=+$('#fin-amt').value,t=+$('#fin-term').value;if(!(a>=50)){$('#fin-out').textContent='Enter an amount of $50 or more.';return}
 const apr=t===36?.049:0;const m=apr?a*(apr/12)/(1-Math.pow(1+apr/12,-t)):a/t;
 $('#fin-out').textContent=money(m)+'/month for '+t+' months · total repayable '+money(m*t)+(apr?' (4.9% APR)':' (0% APR)')}
function pageCheckout(){
 const c=cart(),t=cartTotals();
 if(!c.length)return `<section><div class="wrap"><div class="card" style="text-align:center"><h1>Your cart is empty</h1><p class="lead">Add an appliance first, then checkout takes about a minute.</p><a class="btn honey" href="shop.html">Browse appliances</a></div></div></section>`;
 const u=user();const minD=new Date(Date.now()+2*864e5).toISOString().slice(0,10);
 return `<section><div class="wrap"><span class="eyebrow">Checkout</span><h1>Delivery & payment</h1>
 <div class="split"><div class="card"><form onsubmit="return placeOrder(event)">
 <h3>Your details</h3>
 <div class="grid g2" style="gap:12px"><div><label class="f">Full name</label><input type="text" id="co-name" required value="${u?esc(u.name):''}"></div>
 <div><label class="f">Phone</label><input type="tel" id="co-phone" required placeholder="01XXXXXXXXX"></div></div>
 <label class="f" style="margin-top:12px">Email</label><input type="email" id="co-email" required value="${u?esc(u.email):''}">
 <label class="f" style="margin-top:12px">Delivery address</label><textarea id="co-addr" required placeholder="House, road, area, city"></textarea>
 <div class="grid g2" style="gap:12px;margin-top:12px"><div><label class="f">Delivery date</label><input type="date" id="co-date" min="${minD}" value="${minD}" required></div>
 <div><label class="f">Time slot</label><select id="co-slot"><option>8am–12pm</option><option>12pm–4pm</option><option>4pm–8pm</option></select></div></div>
 <label style="display:flex;gap:9px;margin-top:14px"><input type="checkbox" id="co-remove"> Remove & recycle my old appliance (free over $499, otherwise $25)</label>
 <h3 style="margin-top:22px">Payment</h3>
 <div class="opts" id="pay-opts">${['Card','Cash on delivery','0% finance (24 months)','Mobile banking'].map((m,i)=>`<button type="button" class="chipbtn ${i===0?'on':''}" onclick="pickPay(this,'${m}')">${m}</button>`).join('')}</div>
 <div id="card-fields"><div class="grid g2" style="gap:12px"><div><label class="f">Card number</label><input type="text" id="co-card" inputmode="numeric" placeholder="4242 4242 4242 4242" maxlength="19"></div>
 <div><label class="f">Expiry (MM/YY)</label><input type="text" id="co-exp" placeholder="12/28" maxlength="5"></div></div>
 <p class="meta">Card details are validated in your browser only and never stored.</p></div>
 <p class="err" id="co-err"></p>
 <button class="btn honey" type="submit" style="width:100%">Place order · ${money(t.total)}</button>
 </form></div>
 <div class="card"><h3>Order summary</h3>
 ${c.map(x=>{const p=byId(x.id);return `<div class="citem"><img src="images/${p.img}.jpg" alt=""><div style="flex:1"><b>${esc(p.name)}</b><div class="meta">${x.finish} · ${x.plan}${x.install?' · Installation':''} × ${x.qty}</div></div><b>${money(x.unit*x.qty)}</b></div>`}).join('')}
 <div class="totrow"><span>Subtotal</span><span>${money(t.sub)}</span></div>
 ${t.disc?`<div class="totrow" style="color:var(--green)"><span>Promo ${t.promo}</span><span>−${money(t.disc)}</span></div>`:''}
 <div class="totrow"><span>Delivery</span><span>${t.delivery?money(t.delivery):'FREE'}</span></div>
 <div class="totrow grand"><span>Total</span><span>${money(t.total)}</span></div>
 <p class="meta">HivePoints you'll earn: <b>${Math.round(t.total)}</b> (worth ${money(Math.round(t.total)/100)} off a future order)</p>
 </div></div></div></section>`;
}
let payMethod='Card';
function pickPay(el,m){payMethod=m;[...el.parentNode.children].forEach(c=>c.classList.remove('on'));el.classList.add('on');$('#card-fields').style.display=m==='Card'?'block':'none'}
function placeOrder(e){e.preventDefault();
 const name=$('#co-name').value.trim(),phone=$('#co-phone').value.trim(),email=$('#co-email').value.trim(),addr=$('#co-addr').value.trim(),date=$('#co-date').value,slot=$('#co-slot').value;
 const err=m=>{$('#co-err').textContent=m;return false};
 if(name.length<2)return err('Please enter your full name.');
 if(phone.replace(/\D/g,'').length<10)return err('Please enter a valid phone number (10+ digits).');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err('Please enter a valid email address.');
 if(addr.length<10)return err('Please enter a full delivery address.');
 if(payMethod==='Card'){const card=$('#co-card').value.replace(/\D/g,'');if(card.length<15)return err('Please enter a valid card number.');if(!/^\d{2}\/\d{2}$/.test($('#co-exp').value.trim()))return err('Card expiry must look like MM/YY.')}
 const t=cartTotals();const ref='HH-'+Math.random().toString(36).slice(2,8).toUpperCase();
 const orders=store.get('orders',[]);orders.unshift({ref,date:new Date().toISOString().slice(0,10),items:cart().map(x=>({id:x.id,qty:x.qty,unit:x.unit,finish:x.finish,plan:x.plan,install:x.install})),total:t.total,deliveryDate:date,slot,pay:payMethod,status:'Confirmed — preparing',name,addr});
 store.set('orders',orders);
 const pts=store.get('points',0)+Math.round(t.total);store.set('points',pts);
 store.set('cart',[]);store.set('promo',null);
 document.querySelector('main').innerHTML=`<section><div class="wrap"><div class="card" style="text-align:center;max-width:720px;margin:auto">
 <div style="font-size:3rem">⬢</div><h1>Order confirmed</h1>
 <p class="lead">Thank you, ${esc(name.split(' ')[0])}. Order <b>${ref}</b> is being prepared.</p>
 <table class="spec" style="text-align:left"><tr><th>Delivery</th><td>${date} · ${slot}</td></tr>
 <tr><th>Address</th><td>${esc(addr)}</td></tr><tr><th>Payment</th><td>${payMethod} · ${money(t.total)}</td></tr>
 <tr><th>HivePoints earned</th><td>${Math.round(t.total)} points (balance ${pts.toLocaleString()})</td></tr></table>
 <p class="meta">Our delivery team will text ${esc(phone)} the evening before with a two-hour window.</p>
 <a class="btn honey" href="dashboard.html">Track in dashboard</a> <a class="btn ghost" href="shop.html">Continue shopping</a></div></div></section>`;
 renderChrome();window.scrollTo(0,0);return false}
function authShell(title,sub,inner){return `<section><div class="wrap"><div class="card auth">
<span class="eyebrow">HomeHive account</span><h1 style="font-size:1.9rem">${title}</h1><p class="lead">${sub}</p>${inner}</div></div></section>`}
function pageLogin(){return authShell('Welcome back','Orders, bookings, registered appliances and HivePoints — all in one place.',`
<form onsubmit="return doLogin(event)"><label class="f">Email</label><input type="email" id="li-email" required autocomplete="email">
<label class="f" style="margin-top:12px">Password</label><input type="password" id="li-pass" required autocomplete="current-password">
<p class="err" id="li-err"></p><button class="btn honey" style="width:100%" type="submit">Log in</button></form>
<p class="meta" style="margin-top:16px">New to HomeHive? <a href="signup.html" style="color:var(--teal);font-weight:700">Create an account</a> · <a href="forgot.html" style="color:var(--teal);font-weight:700">Forgot password?</a></p>`)}
function doLogin(e){e.preventDefault();const email=$('#li-email').value.trim().toLowerCase(),pass=$('#li-pass').value;
 const users=store.get('users',{});const u=users[email];
 if(!u||u.hash!==hashPw(pass,u.salt)){$('#li-err').textContent='No account matches that email and password. Check both, or create an account.';return false}
 store.set('session',{name:u.name,email});toast('Welcome back, '+u.name.split(' ')[0]+'!');setTimeout(()=>location.href='dashboard.html',600);return false}
function pageSignup(){return authShell('Create your account','Track orders, book engineers, register warranties and collect HivePoints on every purchase.',`
<form onsubmit="return doSignup(event)"><label class="f">Full name</label><input type="text" id="su-name" required autocomplete="name">
<label class="f" style="margin-top:12px">Email</label><input type="email" id="su-email" required autocomplete="email">
<label class="f" style="margin-top:12px">Phone</label><input type="tel" id="su-phone" required placeholder="01XXXXXXXXX">
<label class="f" style="margin-top:12px">Password (8+ characters)</label><input type="password" id="su-pass" required autocomplete="new-password">
<label class="f" style="margin-top:12px">Confirm password</label><input type="password" id="su-pass2" required autocomplete="new-password">
<p class="err" id="su-err"></p><button class="btn honey" style="width:100%" type="submit">Create account</button></form>
<p class="meta" style="margin-top:16px">Already registered? <a href="login.html" style="color:var(--teal);font-weight:700">Log in</a></p>`)}
function doSignup(e){e.preventDefault();const name=$('#su-name').value.trim(),email=$('#su-email').value.trim().toLowerCase(),
 phone=$('#su-phone').value.trim(),pass=$('#su-pass').value,pass2=$('#su-pass2').value;
 const err=m=>{$('#su-err').textContent=m;return false};
 if(name.length<2)return err('Please enter your full name.');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err('Please enter a valid email address.');
 if(phone.replace(/\D/g,'').length<10)return err('Please enter a valid phone number (10+ digits).');
 if(pass.length<8)return err('Password must be at least 8 characters.');
 if(pass!==pass2)return err('Passwords do not match.');
 const users=store.get('users',{});if(users[email])return err('An account with that email already exists — log in instead.');
 const salt=Math.random().toString(36).slice(2,10);users[email]={name,phone,salt,hash:hashPw(pass,salt),joined:new Date().toISOString().slice(0,10)};
 store.set('users',users);store.set('session',{name,email});store.set('points',store.get('points',0)+200);
 toast('Account created — 200 welcome HivePoints added!');setTimeout(()=>location.href='dashboard.html',700);return false}
function pageForgot(){return authShell('Reset your password','Enter your account email and we will prepare a reset link for you.',`
<form onsubmit="return doForgot(event)"><label class="f">Email</label><input type="email" id="fg-email" required>
<p class="err" id="fg-err"></p><button class="btn honey" style="width:100%" type="submit">Send reset link</button></form>
<p class="meta" style="margin-top:16px">Remembered it? <a href="login.html" style="color:var(--teal);font-weight:700">Back to log in</a></p>`)}
function doForgot(e){e.preventDefault();const email=$('#fg-email').value.trim().toLowerCase();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){$('#fg-err').textContent='Please enter a valid email address.';return false}
 const users=store.get('users',{});const known=!!users[email];
 document.querySelector('.auth').innerHTML=`<span class="eyebrow">HomeHive account</span><h1 style="font-size:1.9rem">Check your inbox</h1>
 <p class="lead">${known?'A password reset link is on its way to <b>'+esc(email)+'</b>. It stays valid for 60 minutes.':'If an account exists for <b>'+esc(email)+'</b>, a reset link is on its way. It stays valid for 60 minutes.'}</p>
 <a class="btn" href="login.html">Back to log in</a>`;return false}
function pageDashboard(){
 const u=user();const orders=store.get('orders',[]),bookings=store.get('bookings',[]),registered=store.get('registered',[]),pts=store.get('points',0);
 const tier=pts>=5000?'Hive Gold':pts>=2000?'Hive Silver':'Hive Member';
 const nextTier=pts>=5000?null:(pts>=2000?5000:2000);
 return `<section><div class="wrap"><span class="eyebrow">My HomeHive</span>
 <h1>${u?'Hello, '+esc(u.name.split(' ')[0]):'Your dashboard'}</h1>
 ${u?'':`<div class="card" style="margin-bottom:22px"><p class="lead" style="margin:0">You're browsing as a guest. <a href="login.html" style="color:var(--teal);font-weight:700">Log in</a> or <a href="signup.html" style="color:var(--teal);font-weight:700">create an account</a> to keep orders, bookings and warranties together across visits.</p></div>`}
 <div class="stats" style="margin:0 0 26px">
 <div class="stat"><b>${orders.length}</b><span>orders placed</span></div>
 <div class="stat"><b>${bookings.length}</b><span>engineer bookings</span></div>
 <div class="stat"><b>${registered.length}</b><span>registered appliances</span></div>
 <div class="stat"><b>${pts.toLocaleString()}</b><span>HivePoints · ${tier}</span></div></div>
 <div class="card" style="margin-bottom:26px"><h3>HivePoints — ${tier}</h3>
 ${nextTier?`<div class="progress"><i style="width:${Math.min(100,pts/nextTier*100)}%"></i></div><p class="meta">${(nextTier-pts).toLocaleString()} points to ${nextTier===5000?'Hive Gold (free annual maintenance)':'Hive Silver (free installation)'} · 100 points = $1 off</p>`
 :`<p class="meta">Top tier reached — free annual maintenance and priority engineer slots are yours.</p>`}</div>
 <div class="grid g2">
 <div class="card"><h2 style="font-size:1.4rem">Orders</h2>
 ${orders.length?orders.map(o=>`<div class="review"><b>${o.ref}</b> <span class="pill">${o.status}</span>
 <div class="meta">Ordered ${o.date} · delivery ${o.deliveryDate} ${o.slot} · ${o.pay}</div>
 ${o.items.map(it=>`<div class="meta">• ${esc(byId(it.id)?.name||'Appliance')} × ${it.qty} — ${money(it.unit*it.qty)}</div>`).join('')}
 <div style="display:flex;justify-content:space-between;margin-top:6px"><b>${money(o.total)}</b>
 <button class="chipbtn" onclick="reorder('${o.ref}')">Reorder</button></div></div>`).join('')
 :`<p class="lead">No orders yet.</p><a class="btn" href="shop.html">Shop appliances</a>`}</div>
 <div>
 <div class="card"><h2 style="font-size:1.4rem">Engineer bookings</h2>
 ${bookings.length?bookings.map((b,i)=>`<div class="review"><b>${b.ref}</b> <span class="pill">${b.status}</span>
 <div class="meta">${b.type} · ${b.app} · ${b.date} ${b.slot} · ${money(b.price)}</div>
 ${b.status==='Confirmed'?`<button class="chipbtn" onclick="cancelBooking(${i})">Cancel booking</button>`:''}</div>`).join('')
 :`<p class="lead">No bookings yet.</p><a class="btn ghost" href="services.html">Book an engineer</a>`}</div>
 <div class="card" style="margin-top:22px"><h2 style="font-size:1.4rem">Wishlist</h2>
 ${wish().length?wish().map(id=>{const p=byId(id);return `<div class="citem"><img src="images/${p.img}.jpg" alt=""><div style="flex:1"><a href="product.html?id=${p.id}"><b>${esc(p.name)}</b></a><div class="meta">${money(p.price)} · ${p.stock} in stock</div></div>
 <button class="btn small" onclick="addToCart(${p.id})">Add</button><button class="chipbtn" onclick="toggleWish(${p.id})">✕</button></div>`}).join('')
 :`<p class="lead">Nothing saved yet — tap ♡ Save on any appliance.</p>`}</div>
 </div></div>
 <div class="grid g2" style="margin-top:26px">
 <div class="card"><h2 style="font-size:1.4rem">Registered appliances & warranties</h2>
 ${registered.length?registered.map((r,i)=>{const end=new Date(r.bought);end.setFullYear(end.getFullYear()+Number(r.years));const days=Math.round((end-Date.now())/864e5);
 return `<div class="review"><b>${esc(r.model)}</b><div class="meta">Bought ${r.bought} · serial ${esc(r.serial)} · warranty ${days>0?days+' days left':'expired '+end.toISOString().slice(0,10)}</div>
 <div class="progress"><i style="width:${Math.max(0,Math.min(100,days/(r.years*365)*100))}%"></i></div>
 <button class="chipbtn" style="margin-top:8px" onclick="removeRegistered(${i})">Remove</button></div>`}).join('')
 :`<p class="lead">Register an appliance to track its warranty countdown and get maintenance reminders.</p>`}
 <h3 style="margin-top:18px">Register an appliance</h3>
 <form onsubmit="return registerAppliance(event)">
 <label class="f">Model</label><select id="rg-model">${PRODUCTS.map(p=>`<option value="${esc(p.name)}|${p.warranty}">${esc(p.name)}</option>`).join('')}</select>
 <div class="grid g2" style="gap:12px;margin-top:12px"><div><label class="f">Purchase date</label><input type="date" id="rg-date" required value="${new Date().toISOString().slice(0,10)}"></div>
 <div><label class="f">Serial number</label><input type="text" id="rg-serial" required placeholder="e.g. HH-2026-88412"></div></div>
 <p class="err" id="rg-err"></p><button class="btn small" type="submit">Register & start warranty tracking</button></form></div>
 <div class="card"><h2 style="font-size:1.4rem">Profile</h2>
 ${u?`<form onsubmit="return saveProfile(event)"><label class="f">Name</label><input type="text" id="pf-name" value="${esc(u.name)}" required>
 <label class="f" style="margin-top:12px">Email</label><input type="email" value="${esc(u.email)}" disabled>
 <label class="f" style="margin-top:12px">Phone</label><input type="tel" id="pf-phone" value="${esc((store.get('users',{})[u.email]||{}).phone||'')}">
 <label class="f" style="margin-top:12px">Home address</label><textarea id="pf-addr" placeholder="House, road, area, city">${esc(store.get('address',''))}</textarea>
 <button class="btn small" style="margin-top:14px" type="submit">Save profile</button></form>`
 :`<p class="lead">Log in to manage your profile, addresses and notification preferences.</p><a class="btn" href="login.html">Log in</a> <a class="btn ghost" href="signup.html">Create account</a>`}
 </div></div></div></section>`;
}
function reorder(ref){const o=store.get('orders',[]).find(x=>x.ref===ref);if(!o)return;
 o.items.forEach(it=>addToCartSilent(it));toast('Order '+ref+' added back to your cart.');renderChrome();openCart()}
function addToCartSilent(it){const p=byId(it.id);if(!p)return;const key=[it.id,it.finish,it.plan,it.install].join('|');const c=cart();const ex=c.find(x=>x.key===key);
 if(ex)ex.qty+=it.qty;else c.push({key,id:it.id,finish:it.finish,plan:it.plan,install:it.install,qty:it.qty,unit:it.unit});store.set('cart',c)}
function cancelBooking(i){const b=store.get('bookings',[]);b[i].status='Cancelled';store.set('bookings',b);toast('Booking '+b[i].ref+' cancelled — no charge.');render()}
function registerAppliance(e){e.preventDefault();const [model,years]=$('#rg-model').value.split('|'),bought=$('#rg-date').value,serial=$('#rg-serial').value.trim();
 if(serial.length<4){$('#rg-err').textContent='Please enter the serial number from the rating plate.';return false}
 const list=store.get('registered',[]);list.unshift({model,years:Number(years),bought,serial});store.set('registered',list);
 toast(model+' registered — warranty tracking started.');render();return false}
function removeRegistered(i){const list=store.get('registered',[]);list.splice(i,1);store.set('registered',list);render()}
function saveProfile(e){e.preventDefault();const u=user();if(!u)return false;const name=$('#pf-name').value.trim();
 if(name.length<2){toast('Please enter your name.',1);return false}
 const users=store.get('users',{});if(users[u.email]){users[u.email].name=name;users[u.email].phone=$('#pf-phone').value.trim();store.set('users',users)}
 store.set('session',{name,email:u.email});store.set('address',$('#pf-addr').value.trim());toast('Profile saved.');render();return false}
function pageAbout(){return `<section><div class="wrap">
<span class="eyebrow">About HomeHive</span><h1>Appliances, without the guesswork</h1>
<div class="split"><div><p class="lead">HomeHive started in 2016 as a two-van repair service in Narail. Customers kept asking the same question — “which one should I actually buy?” — so we opened a shop that answers it honestly: real energy ratings, real stock levels, and the running cost printed next to the price.</p>
<p>Today we run four stores, a fleet of 26 delivery crews and 40 certified engineers. Every large appliance includes a free fit check, two-person delivery, connection and packaging removal — because the sale is only finished when the first wash is running.</p>
<div class="stats" style="grid-template-columns:repeat(2,1fr)"><div class="stat"><b>2016</b><span>founded in Narail</span></div><div class="stat"><b>4</b><span>stores nationwide</span></div><div class="stat"><b>12,400+</b><span>installations done</span></div><div class="stat"><b>4.8★</b><span>18,240 reviews</span></div></div></div>
<div class="pimg"><img src="images/7214338.jpg" alt="Inside a HomeHive store"></div></div>
<h2 style="margin-top:48px">What we promise</h2><div class="grid g3">
${[['Honest energy labels','Every model shows its rating class and estimated yearly running cost before you buy.'],['Fit first, ship second','Free pre-delivery fit check on every bulky appliance — doors, stairs and connections measured.'],['Engineers, not couriers','Installation and repairs by certified HomeHive engineers with fixed prices agreed upfront.'],['Price-match for 14 days','Find it cheaper within two weeks and we refund the difference, no forms in triplicate.'],['Old appliance recycling','We remove and responsibly recycle your old machine on every large delivery.'],['Warranties that answer','HiveCare plans with next-day engineer visits and a human on the phone, 7 days a week.']].map(x=>`<div class="card"><h3>${x[0]}</h3><p class="meta">${x[1]}</p></div>`).join('')}
</div></div></section>`}
function pageContact(){return `<section><div class="wrap">
<span class="eyebrow">Contact</span><h1>Talk to a human</h1>
<p class="lead">📞 09612-345678 (7 days, 8am–10pm) · ✉️ hello@homehive.example · Replies within one working day.</p>
<div class="grid g4" style="margin-bottom:30px">${STORES.map(s=>`<article class="prod"><a class="ph" href="contact.html"><img src="images/${s[3]}.jpg" alt="${s[0]}"></a>
<div class="bd"><h3>${s[0]}</h3><p class="meta">${s[1]}<br>${s[2]}</p>
<button class="btn small ghost" onclick="toast('${s[0]} — ${s[1]}. ${s[2]}.')">Store details</button></div></article>`).join('')}</div>
<div class="split"><div class="card"><h2 style="font-size:1.4rem">Send a message</h2>
<form onsubmit="return sendMessage(event)"><div class="grid g2" style="gap:12px">
<div><label class="f">Name</label><input type="text" id="ct-name" required></div>
<div><label class="f">Email</label><input type="email" id="ct-email" required></div></div>
<label class="f" style="margin-top:12px">Topic</label><select id="ct-topic"><option>Buying advice</option><option>Order & delivery</option><option>Repair & warranty</option><option>Returns</option><option>Something else</option></select>
<label class="f" style="margin-top:12px">Message</label><textarea id="ct-msg" required placeholder="How can we help?"></textarea>
<p class="err" id="ct-err"></p><button class="btn honey" type="submit">Send message</button></form></div>
<div class="pimg"><img src="images/7005292.jpg" alt="HomeHive showroom kitchen"></div></div>
</div></section>`}
function sendMessage(e){e.preventDefault();const name=$('#ct-name').value.trim(),email=$('#ct-email').value.trim(),msg=$('#ct-msg').value.trim();
 if(name.length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||msg.length<10){$('#ct-err').textContent='Please add your name, a valid email and a message of at least 10 characters.';return false}
 const list=store.get('messages',[]);list.unshift({name,email,topic:$('#ct-topic').value,msg,at:new Date().toISOString()});store.set('messages',list);
 toast('Message sent — we reply within one working day.');e.target.reset();return false}
function pageFaq(){const faqs=[
['How fast is delivery?','Most appliances arrive within 48 hours in city areas and 3–4 days elsewhere. You choose the date and time slot at checkout, and we text a two-hour window the evening before.'],
['Is installation really included?','Delivery and installation are free on orders over $499. Below that, professional installation is $49 and includes connection, levelling, a test run and packaging removal.'],
['What if the appliance does not fit?','Every large appliance includes a free pre-delivery fit check. If it still cannot fit on the day, we take it back free and refund you in full.'],
['How does 0% finance work?','Spread the cost over 12 or 24 months at 0% APR on orders over $199, or 36 months at 4.9% APR. Approval takes about two minutes at checkout.'],
['Can I return an appliance?','Yes — 30 days, unused or faulty, with free collection on large appliances. Refunds land within 5 working days of collection.'],
['What does HiveCare cover?','HiveCare extends your warranty by 2 or 4 years, adds accidental-damage cover on the top plan, and guarantees a next-day engineer visit.'],
['Do you take my old appliance away?','Yes. Removal and responsible recycling is free over $499, or $25 as a standalone booking on the Services page.'],
['How do HivePoints work?','Earn 1 point per $1 spent. 100 points = $1 off a future order. Silver tier (2,000 points) unlocks free installation; Gold (5,000) adds free annual maintenance.']];
 return `<section><div class="wrap" style="max-width:860px"><span class="eyebrow">FAQ</span><h1>Questions, answered</h1>
 <div class="faq">${faqs.map(f=>`<details><summary>${f[0]}</summary><p class="meta" style="margin-top:10px">${f[1]}</p></details>`).join('')}</div>
 <div class="card" style="text-align:center"><h3>Still stuck?</h3><p class="lead">Our team answers 7 days a week, 8am–10pm.</p>
 <a class="btn honey" href="contact.html">Contact us</a> <a class="btn ghost" href="services.html">Book an engineer</a></div>
 </div></section>`}
function render(){
 applyTheme();renderChrome();
 const page=document.body.dataset.page;
 const pages={home:pageHome,shop:pageShop,product:pageProduct,bundles:pageBundles,services:pageServices,checkout:pageCheckout,login:pageLogin,signup:pageSignup,forgot:pageForgot,dashboard:pageDashboard,about:pageAbout,contact:pageContact,faq:pageFaq};
 document.querySelector('main').innerHTML=(pages[page]||pageHome)()+compareBar();
 if(page==='shop')renderShopList();
}
document.addEventListener('DOMContentLoaded',render);
