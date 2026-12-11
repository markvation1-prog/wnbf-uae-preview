(function(){
  const page = document.body.dataset.page;
  const links = [["events.html","Events","events"],["anti-doping.html","Anti-doping","doping"],["compete.html","Compete","compete"],["gallery.html","Gallery","gallery"],["contact.html","Contact","contact"]];
  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.innerHTML = `<a class="brand" href="index.html"><img src="assets/img/logo.jpg" alt="WNBF UAE"><b>WNBF <span>UAE</span></b></a>` +
    links.map(([h,t,k]) => `<a class="l ${page===k?"on":""}" href="${h}">${t}</a>`).join("") +
    `<a class="l ${page==="login"?"on":""}" href="login.html">Login</a><a class="cart" href="cart.html" aria-label="Cart">🛒<i id="ccount">0</i></a><a class="cta" href="registration.html">Register</a><button class="burger" aria-label="Menu">☰</button>`;
  document.body.prepend(nav);
  const b = nav.querySelector(".burger");
  b.onclick = () => { const o = nav.classList.toggle("open"); b.textContent = o ? "✕" : "☰"; };
  addEventListener("scroll", () => nav.classList.toggle("solid", scrollY > 60), {passive:true});

  document.querySelectorAll("[data-year]").forEach(e => e.textContent = new Date().getFullYear());

  const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold:.12});
  document.querySelectorAll(".rv").forEach(el => io.observe(el));

  // countdowns
  const cds = document.querySelectorAll(".countdown[data-to]");
  const tick = () => cds.forEach(c => {
    let s = Math.max(0, (new Date(c.dataset.to) - Date.now()) / 1000);
    const v = {d: Math.floor(s/86400), h: Math.floor(s%86400/3600), m: Math.floor(s%3600/60), s: Math.floor(s%60)};
    c.querySelectorAll("[data-u]").forEach(b => b.textContent = String(v[b.dataset.u]).padStart(b.dataset.u==="d"?3:2,"0"));
  });
  if(cds.length){ tick(); setInterval(tick, 1000); }

  // gallery lightbox
  const lb = document.getElementById("lb");
  if(lb){
    const li = document.getElementById("lbimg");
    document.querySelectorAll(".gi").forEach(g => g.onclick = () => { li.src = g.querySelector("img").src; lb.classList.add("on"); });
    lb.onclick = e => { if(e.target !== li) lb.classList.remove("on"); };
    addEventListener("keydown", e => { if(e.key === "Escape") lb.classList.remove("on"); });
  }

  // cart (stored in this browser until real checkout is connected)
  const K="wnbf_cart";
  const get=()=>{try{return JSON.parse(localStorage.getItem(K))||[]}catch(e){return []}};
  const put=c=>{try{localStorage.setItem(K,JSON.stringify(c))}catch(e){} draw();};
  const draw=()=>{
    const c=get(); const n=c.reduce((a,i)=>a+i.q,0);
    const cc=document.getElementById("ccount"); if(cc){cc.textContent=n; cc.style.display=n?"grid":"none";}
    const L=document.getElementById("cartlist"); if(!L) return;
    L.innerHTML = c.length ? c.map((i,x)=>`<div class="citem"><div>${i.name}</div><div class="qty"><button data-x="${x}" data-d="-1">−</button><i>${i.q}</i><button data-x="${x}" data-d="1">+</button></div><b>$${i.price*i.q}</b></div>`).join("")
      : `<p class="empty">Your cart is empty. <a href="registration.html">Go to registration</a></p>`;
    document.getElementById("ctotal").textContent="$"+c.reduce((a,i)=>a+i.price*i.q,0);
    L.querySelectorAll("button").forEach(b=>b.onclick=()=>{const c=get();const i=c[b.dataset.x];i.q+=+b.dataset.d;if(i.q<1)c.splice(b.dataset.x,1);put(c);});
  };
  const toast=t=>{let e=document.querySelector(".toast");if(!e){e=document.createElement("div");e.className="toast";document.body.append(e);}e.textContent=t;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),1800);};
  document.querySelectorAll(".add").forEach(b=>b.onclick=()=>{const c=get();const f=c.find(i=>i.id===b.dataset.id);f?f.q++:c.push({id:b.dataset.id,name:b.dataset.name,price:+b.dataset.price,q:1});put(c);toast("Added to cart ✓");});
  document.querySelectorAll(".cats button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".cats button").forEach(x=>x.classList.toggle("on",x===b));document.querySelectorAll(".prod").forEach(p=>p.classList.toggle("hide",b.dataset.f!=="all"&&p.dataset.cat!==b.dataset.f));});
  const co=document.getElementById("checkout");
  if(co) co.onclick=e=>{ if(!get().length){ e.preventDefault(); toast("Cart is empty"); } };
  const cf=document.getElementById("coform");
  if(cf){
    const c=get(), tot=c.reduce((a,i)=>a+i.price*i.q,0);
    document.getElementById("colist").innerHTML = c.length ? c.map(i=>`<div class="coitem"><div>${i.name}${i.q>1?` <em>x${i.q}</em>`:""}</div><b>$${i.price*i.q}</b></div>`).join("")
      : `<p class="empty">Your cart is empty. <a href="registration.html">Go to registration</a></p>`;
    document.getElementById("cototal").textContent="$"+tot;
    document.getElementById("paybtn").textContent="Pay $"+tot;
    cf.onsubmit=e=>{e.preventDefault();
      if(!get().length){document.getElementById("comsg").textContent="Your cart is empty.";return;}
      document.getElementById("doneemail").textContent=cf.email.value;
      cf.style.display="none"; document.querySelector(".cosum").style.display="none";
      document.getElementById("codone").classList.add("on"); put([]); document.getElementById("codone").scrollIntoView({behavior:"smooth",block:"center"});
    };
  }
  const lf=document.getElementById("loginform");
  if(lf) lf.onsubmit=e=>{e.preventDefault();document.getElementById("loginmsg").textContent="Athlete accounts launch with the new checkout. For now email info@wnbfuae.com.";};
  draw();
})();
