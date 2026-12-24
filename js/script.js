(function(){
  if(window.__portfolioUiInitialized)return;
  window.__portfolioUiInitialized=true;

  document.documentElement.classList.add("js");

  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Menu mobile
  document.querySelectorAll(".nav-toggle").forEach(toggle=>{
    const menu=document.getElementById("main-navigation");
    if(!menu)return;
    toggle.addEventListener("click",()=>{
      const open=toggle.getAttribute("aria-expanded")!=="true";
      toggle.setAttribute("aria-expanded",String(open));
      toggle.setAttribute("aria-label",open?"Fermer le menu":"Ouvrir le menu");
      menu.classList.toggle("is-open",open);
    });
    menu.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
      toggle.setAttribute("aria-expanded","false");
      toggle.setAttribute("aria-label","Ouvrir le menu");
      menu.classList.remove("is-open");
    }));
  });

  // Apparition progressive au défilement
  const revealTargets=document.querySelectorAll(".card,.project,.stat,.step,figure,.experience-entry,.edu li,.language-section");
  revealTargets.forEach((element,index)=>{
    element.classList.add("reveal");
    if(!reducedMotion)element.style.transitionDelay=`${Math.min(index%4,3)*70}ms`;
  });

  if("IntersectionObserver" in window&&!reducedMotion){
    const revealObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },{threshold:.12,rootMargin:"0px 0px -40px"});
    revealTargets.forEach(element=>revealObserver.observe(element));
  }else{
    revealTargets.forEach(element=>element.classList.add("is-visible"));
  }

  // Lien actif dans la navigation
  document.querySelectorAll("nav ul a").forEach(link=>{
    const hash=link.getAttribute("href")||"";
    if(hash.startsWith("#")&&hash.length>1){
      const target=document.querySelector(hash);
      if(target&&"IntersectionObserver" in window){
        const observer=new IntersectionObserver(entries=>{
          entries.forEach(entry=>{
            if(entry.isIntersecting){
              document.querySelectorAll("nav ul a.is-active").forEach(active=>active.classList.remove("is-active"));
              link.classList.add("is-active");
            }
          });
        },{rootMargin:"-35% 0px -55%",threshold:0});
        observer.observe(target);
      }
    }
  });

  const currentPage=location.pathname.split("/").pop()||"index.html";
  document.querySelectorAll("nav ul a").forEach(link=>{
    const href=link.getAttribute("href")||"";
    if(!href.startsWith("#")&&href.startsWith(currentPage))link.classList.add("is-active");
  });

  // Effet incliné sur les cartes
  if(!reducedMotion&&window.matchMedia("(pointer:fine)").matches){
    document.querySelectorAll(".card").forEach(card=>{
      card.addEventListener("pointermove",event=>{
        const rect=card.getBoundingClientRect();
        const x=(event.clientX-rect.left)/rect.width-.5;
        const y=(event.clientY-rect.top)/rect.height-.5;
        card.style.transform=`perspective(900px) translateY(-3px) rotateX(${-y*4}deg) rotateY(${x*4}deg)`;
      });
      card.addEventListener("pointerleave",()=>{card.style.transform="";});
    });
  }

  // Bouton de retour en haut
  const backToTop=document.createElement("button");
  backToTop.type="button";
  backToTop.className="back-to-top";
  backToTop.setAttribute("aria-label","Retour en haut");
  backToTop.innerHTML="&#8593;";
  document.body.appendChild(backToTop);
  const updateBackToTop=()=>backToTop.classList.toggle("is-visible",window.scrollY>500);
  window.addEventListener("scroll",updateBackToTop,{passive:true});
  updateBackToTop();
  backToTop.addEventListener("click",()=>window.scrollTo({top:0,behavior:reducedMotion?"auto":"smooth"}));

  // Fait ouvrir les fiches détaillées sur la page Projets depuis les cartes de l'accueil.
  if(document.body.classList.contains("home-page")){
    document.querySelectorAll('.card[href^="#"]').forEach(card=>{
      card.setAttribute("href",`projets.html${card.getAttribute("href")}`);
    });
  }

  const renderStageMatrix=()=>{
    const dz=document.getElementById("delta");
    if(!dz||dz.dataset.rendered==="true"||dz.children.length>0)return;
    dz.dataset.rendered="true";
    const NS="http://www.w3.org/2000/svg";
    const el=(tag,attrs,parent,text)=>{const node=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,value));if(text!==undefined)node.textContent=text;if(parent)parent.appendChild(node);return node;};
    const M=[[1,1,0],[0,0,0],[1,0,1],[0,0,0],[0,0,0],[0,0,0],[1,1,1],[0,1,0],[0,0,0]];
    const role=["g","r","g","G","G","G","g","g","r"];
    const X0=110,Y0=40,cw=56,ch=26,gap=10;
    ["Maladie 1","Maladie 2","Maladie 3"].forEach((label,k)=>el("text",{x:X0+k*cw+cw/2,y:Y0-12,"text-anchor":"middle","font-size":11,fill:"#6D675F"},dz,label));
    M.forEach((row,j)=>{
      const g=Math.floor(j/3), y=Y0+j*ch+g*gap;
      el("text",{x:X0-10,y:y+ch/2+4,"text-anchor":"end","font-size":11,fill:"#14213D"},dz,"SNP "+(j+1));
      row.forEach((value,k)=>{
        const fill=value?"#14213D":(role[j]==="G"?"#E4DCD1":(role[j]==="r"?"#B9B7B0":"#F1EDE5"));
        el("rect",{x:X0+k*cw+2,y:y+2,width:cw-4,height:ch-4,rx:4,fill},dz);
      });
      if(j%3===0){
        el("text",{x:X0+3*cw+14,y:y+ch*1.5+4,"font-size":12,"font-weight":600,fill:"#14213D"},dz,"Gène "+(g+1));
        el("line",{x1:X0+3*cw+6,x2:X0+3*cw+6,y1:y+3,y2:y+3*ch-3,stroke:"#14213D","stroke-width":2},dz);
      }
    });
    [["#14213D","coefficient non nul"],["#F1EDE5","nul (niveau individuel)"],["#B9B7B0","SNP éliminé (niveau SNP)"],["#E4DCD1","gène éliminé (niveau gène)"]].forEach((item,i)=>{
      const x=i<2?10:200, yy=Y0+9*ch+2*gap+16+(i%2)*20;
      el("rect",{x,y:yy-10,width:14,height:14,rx:3,fill:item[0]},dz);
      el("text",{x:x+20,y:yy+1,"font-size":10.5,fill:"#14213D"},dz,item[1]);
    });
  };

  document.addEventListener("DOMContentLoaded",renderStageMatrix);

  if(document.body.classList.contains("projects-page")){
    const projectFilters=[...document.querySelectorAll(".project-filter")];
    const projectCards=[...document.querySelectorAll(".card[data-category]")];

    const updateProjectFilters=()=>{
      const counts={all:projectCards.length};
      projectCards.forEach(card=>{const category=card.dataset.category;if(category)counts[category]=(counts[category]||0)+1;});
      projectFilters.forEach(button=>{
        const category=button.dataset.filter;
        const count=category===undefined?0:(counts[category]||0);
        const label=button.querySelector("span");
        if(label)label.textContent=String(count);
        if(category!=="all"){button.disabled=count===0;if(count===0)button.setAttribute("aria-disabled","true");else button.removeAttribute("aria-disabled");}
      });
    };

    updateProjectFilters();
    projectFilters.forEach(button=>button.addEventListener("click",()=>{
      if(button.disabled)return;
      const category=button.dataset.filter;
      projectFilters.forEach(filter=>{const active=filter===button;filter.classList.toggle("is-active",active);filter.setAttribute("aria-pressed",String(active));});
      projectCards.forEach(card=>{card.hidden=category!=="all"&&card.dataset.category!==category;});
      document.querySelector("main.subpage")?.scrollIntoView({behavior:"smooth",block:"start"});
    }));

    if(location.hash){
      requestAnimationFrame(()=>document.querySelector(location.hash)?.scrollIntoView({behavior:"auto",block:"start"}));
    }
  }

  document.body.classList.remove("is-loading-projects");

  const NSCharts="http://www.w3.org/2000/svg";
  const chartEl=(tag,attrs,parent,text)=>{const node=document.createElementNS(NSCharts,tag);Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,value));if(text!==undefined)node.textContent=text;if(parent)parent.appendChild(node);return node;};

  const renderProjectCharts=()=>{
    const rank=[
      ["XGBoost · brut",0.985,0.00379,"xgb"],["XGBoost · normalisé",0.985,0.00379,"xgb"],["XGBoost · transformé",0.984,0.00383,"xgb"],
      ["Random Forest · normalisé",0.983,0.00339,"rf"],["Random Forest · brut",0.983,0.00355,"rf"],["Random Forest · transformé",0.981,0.00330,"rf"],
      ["MLP · brut",0.979,0.00303,"mlp"],["MLP · normalisé",0.976,0.00312,"mlp"],["MLP · transformé",0.975,0.00329,"mlp"],["KNN · transformé",0.975,0.00360,"knn"]
    ];
    const rankColors={xgb:"#14213D",rf:"#C8553D",mlp:"#6D675F",knn:"#B9B7B0"};
    const rankSvg=document.getElementById("rank");
    if(rankSvg&&rankSvg.children.length===0){
      rankSvg.replaceChildren();
      const L=200,R=700,T=14,rowH=27,xmin=0.965,xmax=0.990;
      const x=v=>L+(v-xmin)/(xmax-xmin)*(R-L);
      for(let t=0.965;t<=0.9901;t+=0.005){
        chartEl("line",{x1:x(t),x2:x(t),y1:T-4,y2:T+rank.length*rowH,stroke:"#E4DCD1"},rankSvg);
        chartEl("text",{x:x(t),y:T+rank.length*rowH+18,"text-anchor":"middle","font-size":11,fill:"#6D675F"},rankSvg,t.toFixed(3).replace(".",","));
      }
      chartEl("text",{x:(L+R)/2,y:T+rank.length*rowH+38,"text-anchor":"middle","font-size":11.5,fill:"#6D675F"},rankSvg,"AUC en validation croisée (10 blocs)");
      rank.forEach((d,i)=>{const y=T+i*rowH+rowH/2;chartEl("text",{x:L-12,y:y+4,"text-anchor":"end","font-size":12.5,fill:"#14213D","font-weight":i===0?600:400},rankSvg,d[0]);chartEl("line",{x1:x(d[1]-d[2]),x2:x(d[1]+d[2]),y1:y,y2:y,stroke:rankColors[d[3]],"stroke-width":2,"stroke-linecap":"round",opacity:.55},rankSvg);chartEl("circle",{cx:x(d[1]),cy:y,r:5.5,fill:rankColors[d[3]]},rankSvg);});
    }

    const vip=[["X.3",0.235],["X.4",0.144],["remove",0.100],["CAPAVE",0.061],["hp",0.058],["CAPMAX",0.049],["your",0.044],["free",0.040],["george",0.033],["CAPTOT",0.030]];
    const vipSvg=document.getElementById("vip");
    if(vipSvg&&vipSvg.children.length===0){
      vipSvg.replaceChildren();
      const VL=78,VR=385,VT=6,vh=23,vmax=0.25;
      const vx=val=>VL+val/vmax*(VR-VL);
      [0,0.05,0.10,0.15,0.20,0.25].forEach(t=>{chartEl("line",{x1:vx(t),x2:vx(t),y1:VT,y2:VT+vip.length*vh,stroke:"#E4DCD1"},vipSvg);chartEl("text",{x:vx(t),y:VT+vip.length*vh+15,"text-anchor":"middle","font-size":10.5,fill:"#6D675F"},vipSvg,t.toFixed(2).replace(".",","));});
      chartEl("text",{x:(VL+VR)/2,y:VT+vip.length*vh+33,"text-anchor":"middle","font-size":11,fill:"#6D675F"},vipSvg,"Importance (gain)");
      vip.forEach((d,i)=>{const y=VT+i*vh;chartEl("text",{x:VL-8,y:y+vh/2+4,"text-anchor":"end","font-size":12,fill:"#14213D"},vipSvg,d[0]);chartEl("rect",{x:VL,y:y+4,width:vx(d[1])-VL,height:vh-8,rx:3,fill:i<3?"#C8553D":"#B9B7B0"},vipSvg);});
    }

    const gl=[["Poids lourd – piéton",1.48],["Latérite en bon état",1.28],["Véhicule léger – piéton",0.70],["Poids lourd – deux-roues",0.68],["Goudron en bon état",0.30],["Poids lourd – véhicule léger",0.25],["Deux-roues – deux-roues",0.25],["Véhicule léger – deux-roues",0.21],["Véhicule en bon état",-0.19],["Voie urbaine",-0.15]];
    const glSvg=document.getElementById("glarma");
    if(glSvg&&glSvg.children.length===0){
      glSvg.replaceChildren();
      const GL=230,GR=690,GT=8,gh=27,gmin=-0.5,gmax=1.6;
      const gx=val=>GL+(val-gmin)/(gmax-gmin)*(GR-GL);
      [-0.5,0,0.5,1,1.5].forEach(t=>{chartEl("line",{x1:gx(t),x2:gx(t),y1:GT,y2:GT+gl.length*gh,stroke:t===0?"#6D675F":"#E4DCD1"},glSvg);chartEl("text",{x:gx(t),y:GT+gl.length*gh+18,"text-anchor":"middle","font-size":11,fill:"#6D675F"},glSvg,(t>0?"+":"")+t.toString().replace(".",",")+" %");});
      chartEl("text",{x:(GL+GR)/2,y:GT+gl.length*gh+38,"text-anchor":"middle","font-size":11.5,fill:"#6D675F"},glSvg,"Variation du nombre attendu de décès par accident supplémentaire");
      gl.forEach((d,i)=>{const y=GT+i*gh,x0=gx(0),x1=gx(d[1]);chartEl("text",{x:GL-12,y:y+gh/2+4,"text-anchor":"end","font-size":12.5,fill:"#14213D"},glSvg,d[0]);chartEl("rect",{x:Math.min(x0,x1),y:y+5,width:Math.abs(x1-x0),height:gh-10,rx:3,fill:d[1]>0?"#14213D":"#C8553D"},glSvg);chartEl("text",{x:d[1]>0?x1+6:x1-6,y:y+gh/2+4,"text-anchor":d[1]>0?"start":"end","font-size":11.5,fill:"#14213D"},glSvg,(d[1]>0?"+":"")+d[1].toFixed(2).replace(".",",")+" %");});
    }

    const sensitivity=[["β (transmission)",1.0],["α (incubation)",0.167],["ω (perte de protection)",0.071],["ρ (quarantaine)",-0.064],["θ (vaccination)",-0.074],["τ (efficacité vaccin)",-0.088],["γ (guérison)",-0.102],["μ (mortalité naturelle)",-0.184],["δ (létalité Ebola)",-0.814]];
    const sensSvg=document.getElementById("sens");
    if(sensSvg&&sensSvg.children.length===0){
      sensSvg.replaceChildren();
      const SL=150,SR=390,ST=4,sh=28,smin=-1,smax=1.1;
      const sx=v=>SL+(v-smin)/(smax-smin)*(SR-SL);
      [-1,-0.5,0,0.5,1].forEach(t=>{chartEl("line",{x1:sx(t),x2:sx(t),y1:ST,y2:ST+sensitivity.length*sh,stroke:t===0?"#6D675F":"#E4DCD1"},sensSvg);chartEl("text",{x:sx(t),y:ST+sensitivity.length*sh+15,"text-anchor":"middle","font-size":10.5,fill:"#6D675F"},sensSvg,t.toString().replace(".",","));});
      sensitivity.forEach((d,i)=>{const y=ST+i*sh;chartEl("text",{x:SL-8,y:y+sh/2+4,"text-anchor":"end","font-size":11,fill:"#14213D"},sensSvg,d[0]);chartEl("rect",{x:Math.min(sx(0),sx(d[1])),y:y+6,width:Math.abs(sx(d[1])-sx(0)),height:sh-12,rx:3,fill:d[1]>0?"#14213D":"#C8553D"},sensSvg);});
    }

    const vaccSvg=document.getElementById("vacc");
    if(vaccSvg&&vaccSvg.children.length===0){
      vaccSvg.replaceChildren();
      const mu=0.02,om=0.5,R00=1.83,EL=44,ER=300,ET=12,EB=250,tmax=2,rmin=0,rmax=2;
      const ex=t=>EL+t/tmax*(ER-EL),ey=r=>EB-(r-rmin)/(rmax-rmin)*(EB-ET);
      [0,0.5,1,1.5,2].forEach(r=>{chartEl("line",{x1:EL,x2:ER,y1:ey(r),y2:ey(r),stroke:r===1?"#C8553D":"#E4DCD1","stroke-dasharray":r===1?"4 3":""},vaccSvg);chartEl("text",{x:EL-6,y:ey(r)+4,"text-anchor":"end","font-size":10.5,fill:"#6D675F"},vaccSvg,r.toString().replace(".",","));});
      [0,0.5,1,1.5,2].forEach(t=>chartEl("text",{x:ex(t),y:EB+15,"text-anchor":"middle","font-size":10.5,fill:"#6D675F"},vaccSvg,t.toString().replace(".",",")));
      chartEl("text",{x:(EL+ER)/2,y:EB+33,"text-anchor":"middle","font-size":11,fill:"#6D675F"},vaccSvg,"Taux de vaccination θ (par jour)");
      chartEl("text",{x:EL+6,y:ey(1)+14,"text-anchor":"start","font-size":10.5,fill:"#C8553D"},vaccSvg,"seuil R₀ = 1");
      [[0.5,"#B9B7B0"],[0.7,"#C8553D"],[0.9,"#14213D"]].forEach(([tau,c])=>{let d="";for(let k=0;k<=100;k++){const t=k/100*tmax,r=R00*(mu+om+(1-tau)*t)/(mu+om+t);d+=(k?"L":"M")+ex(t).toFixed(1)+" "+ey(r).toFixed(1);}chartEl("path",{d,fill:"none",stroke:c,"stroke-width":2.5},vaccSvg);const rEnd=R00*(mu+om+(1-tau)*tmax)/(mu+om+tmax);chartEl("text",{x:ER+6,y:ey(rEnd)+4,"font-size":11,fill:"#14213D"},vaccSvg,"τ = "+Math.round(tau*100)+" %");});
    }
  };

  renderProjectCharts();
  document.addEventListener("DOMContentLoaded",renderProjectCharts);

  // Projets phares indépendants de la page des projets
  if(document.body.classList.contains("home-page")){
    const featured=[
      {id:"pleiotropie",kicker:"Stage de recherche | Biostatistique",title:"Identifier des biomarqueurs associés à plusieurs pathologies",description:"Sélection pénalisée multi-level dans un modèle multinomial pour détecter des variants génétiques pléiotropes.",tags:["Haute dimension","ADMM","Génomique"]},
      {id:"databattle",kicker:"Challenge | Python",title:"Prédire la fin d'une alerte orage",description:"Modèle de survie puis classifieur XGBoost pour lever les alertes orage plus tôt sans augmenter le risque.",tags:["Survie AFT","XGBoost","SHAP"]},
      {id:"tidymodels",kicker:"Machine learning | R",title:"Pipelines reproductibles avec tidymodels",description:"Comparaison de 16 pipelines pour détecter les spams avec validation croisée et hyperparamétrage.",tags:["tidymodels","XGBoost","Validation croisée"]}
    ];

    const track=document.querySelector("#featured-projects .carousel-track");
    if(track){
      featured.forEach((project,index)=>{
        const card=document.createElement("a");
        card.className="card featured-card";
        card.dataset.featured="true";
        card.href=`projets-1.html#${project.id}`;
        card.style.setProperty("--featured-delay",`${index*130}ms`);

        const kicker=document.createElement("span");
        kicker.className="kicker";
        kicker.textContent=project.kicker;
        const title=document.createElement("h3");
        title.textContent=project.title;
        const description=document.createElement("p");
        description.textContent=project.description;
        const tags=document.createElement("div");
        tags.className="tags";
        project.tags.forEach(tagText=>{const tag=document.createElement("span");tag.className="tag";tag.textContent=tagText;tags.appendChild(tag);});

        card.append(kicker,title,description,tags);
        track.appendChild(card);
      });

      const cards=[...track.querySelectorAll(".featured-card")];
      const previous=document.querySelector("#featured-projects .carousel-prev");
      const next=document.querySelector("#featured-projects .carousel-next");
      const count=document.querySelector("#featured-projects .carousel-count");
      let active=0;

      const updateFeatured=()=>{
        cards.forEach((card,index)=>card.classList.toggle("is-featured-active",index===active));
        if(count)count.textContent=`${String(active+1).padStart(2,"0")} / ${String(cards.length).padStart(2,"0")}`;
      };

      previous?.addEventListener("click",()=>{active=(active-1+cards.length)%cards.length;updateFeatured();cards[active]?.scrollIntoView({behavior:"smooth",block:"nearest",inline:"center"});});
      next?.addEventListener("click",()=>{active=(active+1)%cards.length;updateFeatured();cards[active]?.scrollIntoView({behavior:"smooth",block:"nearest",inline:"center"});});
      cards.forEach((card,index)=>card.addEventListener("mouseenter",()=>{active=index;updateFeatured();}));
      updateFeatured();

      if(!reducedMotion){
        const section=document.getElementById("featured-projects");
        let hasStarted=false;

        const installCards=()=>{
          if(hasStarted)return;
          hasStarted=true;
          track.classList.add("is-ready");
          cards.forEach((card,index)=>{
            window.setTimeout(()=>card.classList.add("is-installed"),index*180);
          });
        };

        if("IntersectionObserver" in window&&section){
          const observer=new IntersectionObserver(entries=>{
            if(entries.some(entry=>entry.isIntersecting)){
              installCards();
              observer.unobserve(section);
            }
          },{threshold:.18,rootMargin:"0px 0px -40px"});
          observer.observe(section);
        }else{
          installCards();
        }
      }else{
        track.classList.add("is-ready");
        cards.forEach(card=>card.classList.add("is-installed"));
      }
    }
  }
})();
