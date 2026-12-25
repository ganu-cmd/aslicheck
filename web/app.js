
// AsliCheck web checker. No external requests; works offline after load.
// Mirrors the rules in src/check.js (the library is the reference implementation).
(function () {
  "use strict";
  var ORGS = window.ASLICHECK_REGISTRY || [];
  var lang = "en";
  var STR = {
    en: {
      tag: "Is this number, link or UPI ID really official? Paste it and check before you trust it.",
      label: "Paste a phone number, website link, UPI ID or SMS sender ID",
      check: "Check now",
      privacy: "Your input never leaves this page. Checking happens on your phone/computer only.",
      lostTitle: "Money already lost?",
      lostBody: "Call the national cyber-fraud helpline 1930 immediately, then report at cybercrime.gov.in. Report suspected fraud calls/SMS/WhatsApp on Sanchar Saathi (sancharsaathi.gov.in → Chakshu). Never share OTP, UPI PIN, CVV or password with anyone.",
      registryTitle: "Verified official contacts in the registry",
      searchLabel: "Search organisations",
      disclaimer: "AsliCheck is an independent open-source project, not a government or bank service. The registry is small and growing: “not in registry” means unverified, never “safe”. Always confirm through the official app, official website or branch.",
      official: "✅ OFFICIAL", lookalike: "⚠️ LOOKALIKE — warning", unverified: "❓ NOT IN REGISTRY — unverified, be careful",
      next: "What to do next",
      nextOfficial: "This matches a verified registry entry. Still never share OTP, UPI PIN, CVV or password. If they called you, hang up and dial the official number yourself.",
      nextLookalike: "Do not click, do not pay, do not share OTP/PIN/CVV. Contact the real organisation only via its official app/website or the number on your card. If money is lost, call 1930 now and report at cybercrime.gov.in.",
      nextUnverified: "Not in the registry does NOT mean safe. Do not pay or share OTP/PIN/CVV. Verify via the official app, official website (typed by you), card-back number or branch. If money is lost, call 1930 now.",
      verified: "last verified", source: "official source", domains: "Official domains", phones: "Official numbers",
      noPhone: "No public phone number verified — use the official app/website only."
    },
    hi: {
      tag: "क्या यह नंबर, लिंक या UPI ID सच में आधिकारिक है? भरोसा करने से पहले यहाँ जाँचें।",
      label: "फ़ोन नंबर, वेबसाइट लिंक, UPI ID या SMS भेजने वाले का नाम (sender ID) यहाँ डालें",
      check: "अभी जाँचें",
      privacy: "आपकी जानकारी इस पेज से बाहर नहीं जाती। जाँच सिर्फ़ आपके फ़ोन/कंप्यूटर पर होती है।",
      lostTitle: "पैसे जा चुके हैं?",
      lostBody: "तुरंत राष्ट्रीय साइबर-धोखाधड़ी हेल्पलाइन 1930 पर कॉल करें, फिर cybercrime.gov.in पर रिपोर्ट करें। संदिग्ध कॉल/SMS/WhatsApp की रिपोर्ट Sanchar Saathi (sancharsaathi.gov.in → Chakshu) पर करें। OTP, UPI PIN, CVV या पासवर्ड किसी को न बताएँ।",
      registryTitle: "रजिस्ट्री में सत्यापित आधिकारिक संपर्क",
      searchLabel: "संगठन खोजें",
      disclaimer: "AsliCheck एक स्वतंत्र ओपन-सोर्स प्रोजेक्ट है, सरकारी या बैंक सेवा नहीं। रजिस्ट्री अभी छोटी है: “रजिस्ट्री में नहीं है” का मतलब है असत्यापित — “सुरक्षित” कभी नहीं। हमेशा आधिकारिक ऐप, वेबसाइट या शाखा से पुष्टि करें।",
      official: "✅ आधिकारिक (OFFICIAL)", lookalike: "⚠️ नकली जैसा (LOOKALIKE) — सावधान", unverified: "❓ रजिस्ट्री में नहीं — असत्यापित, सावधान रहें",
      next: "अब क्या करें",
      nextOfficial: "यह सत्यापित रजिस्ट्री एंट्री से मिलता है। फिर भी OTP, UPI PIN, CVV या पासवर्ड कभी न बताएँ। अगर उन्होंने कॉल किया था, तो काटकर आधिकारिक नंबर खुद डायल करें।",
      nextLookalike: "क्लिक न करें, पैसे न भेजें, OTP/PIN/CVV न बताएँ। असली संगठन से सिर्फ़ आधिकारिक ऐप/वेबसाइट या कार्ड पर छपे नंबर से संपर्क करें। पैसे गए हों तो अभी 1930 पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें।",
      nextUnverified: "रजिस्ट्री में न होना “सुरक्षित” नहीं है। पैसे न भेजें, OTP/PIN/CVV न बताएँ। आधिकारिक ऐप, खुद टाइप की हुई आधिकारिक वेबसाइट, कार्ड पर छपे नंबर या शाखा से पुष्टि करें। पैसे गए हों तो अभी 1930 पर कॉल करें।",
      verified: "अंतिम सत्यापन", source: "आधिकारिक स्रोत", domains: "आधिकारिक डोमेन", phones: "आधिकारिक नंबर",
      noPhone: "कोई सार्वजनिक फ़ोन नंबर सत्यापित नहीं है — सिर्फ़ आधिकारिक ऐप/वेबसाइट का उपयोग करें।"
    }
  };

  function fold(s){return String(s).toLowerCase().replace(/rn/g,"m").replace(/0/g,"o").replace(/1/g,"l").replace(/[^a-z]/g,"");}
  function tokens(org){
    var t={}, list=[org.id,(org.id||"").replace(/-/g,"")].concat(org.aliases||[]).concat((org.domains||[]).map(function(d){return d.split(".")[0];}));
    list.forEach(function(x){var f=fold(x); if(f.length>=3)t[f]=1;});
    return Object.keys(t);
  }
  function brandHit(text){
    var flat=fold(text), segs=String(text).toLowerCase().split(/[^a-z]+/).filter(Boolean);
    for(var i=0;i<ORGS.length;i++){var ts=tokens(ORGS[i]);
      for(var j=0;j<ts.length;j++){var t=ts[j];
        if(t.length>=4 && flat.indexOf(t)>=0) return ORGS[i];
        if(t.length===3 && segs.some(function(s){return s===t||(s.indexOf(t)===0&&s.length<=t.length+4);})) return ORGS[i];
      }}
    return null;
  }
  function normPhone(raw){
    var s=String(raw).replace(/[०-९]/g,function(d){return "०१२३४५६७८९".indexOf(d);});
    if(/[a-zA-Z]/.test(s))return null;
    s=s.replace(/[\s\-().]/g,""); if(!/^\+?\d+$/.test(s))return null;
    var d=s.replace(/^\+/,"");
    if(d.indexOf("0091")===0)d=d.slice(2);
    if(d.length<=5)return d;
    if(d.indexOf("911800")===0&&(d.length===10||d.length===13))return "+"+d;
    if(d.indexOf("91")===0&&d.length>=12)return "+"+d;
    if(d[0]==="0"&&d.length===11)return "+91"+d.slice(1);
    if(d.length===10||d.indexOf("1800")===0)return "+91"+d;
    return "+"+d;
  }
  function normDomain(raw){
    var s=String(raw).trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//,"").split(/[/?#]/)[0];
    if(s.indexOf("@")>=0)s=s.split("@").pop();
    return s.split(":")[0].replace(/\.$/,"").replace(/^www\./,"");
  }

  function check(raw){
    var input=String(raw||"").trim();
    if(!input)return{verdict:"unverified",org:null,reason:""};
    var i,j,org;
    if(/^[A-Za-z]{2}-[A-Za-z0-9]{6}(-[A-Za-z])?$/.test(input)){
      var header=input.toUpperCase().split("-")[1];
      for(i=0;i<ORGS.length;i++)if((ORGS[i].smsSenderIds||[]).some(function(id){return id.split("-")[1]===header;}))
        return{verdict:"official",org:ORGS[i],reason:input};
      org=brandHit(header.toLowerCase());
      return org?{verdict:"lookalike",org:org,reason:input}:{verdict:"unverified",org:null,reason:input};
    }
    if(input.indexOf("@")>0&&!/\s/.test(input)){
      var m=input.toLowerCase().match(/^([a-z0-9._-]{2,})@([a-z]{2,})$/);
      if(m){
        for(i=0;i<ORGS.length;i++)if((ORGS[i].upiHandles||[]).indexOf(input.toLowerCase())>=0)
          return{verdict:"official",org:ORGS[i],reason:input};
        org=brandHit(m[1]);
        return org?{verdict:"lookalike",org:org,reason:input}:{verdict:"unverified",org:null,reason:input};
      }
    }
    var phone=normPhone(input), digits=(input.match(/\d/g)||[]).length;
    if(phone&&digits>=3&&!/[a-zA-Z]/.test(input)){
      for(i=0;i<ORGS.length;i++)for(j=0;j<(ORGS[i].phoneNumbers||[]).length;j++)
        if(normPhone(ORGS[i].phoneNumbers[j].number)===phone)
          return{verdict:"official",org:ORGS[i],reason:phone+" — "+ORGS[i].phoneNumbers[j].label};
      return{verdict:"unverified",org:null,reason:phone};
    }
    var host=normDomain(input);
    if(host.indexOf(".")>0){
      for(i=0;i<ORGS.length;i++)for(j=0;j<(ORGS[i].domains||[]).length;j++){
        var d=ORGS[i].domains[j];
        if(host===d||host.slice(-(d.length+1))==="."+d)return{verdict:"official",org:ORGS[i],reason:host};
      }
      org=brandHit(host);
      return org?{verdict:"lookalike",org:org,reason:host}:{verdict:"unverified",org:null,reason:host};
    }
    org=brandHit(input.toLowerCase());
    return org?{verdict:"lookalike",org:org,reason:input}:{verdict:"unverified",org:null,reason:input};
  }

  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  var resultEl=document.getElementById("result");
  function renderResult(){
    var v=document.getElementById("input").value;
    if(!v.trim()){resultEl.innerHTML="";return;}
    var r=check(v), t=STR[lang];
    var next=r.verdict==="official"?t.nextOfficial:r.verdict==="lookalike"?t.nextLookalike:t.nextUnverified;
    resultEl.innerHTML='<section class="verdict '+r.verdict+'"><h2>'+esc(t[r.verdict])+(r.org?" — "+esc(r.org.name):"")+"</h2>"+
      (r.reason?"<p><code>"+esc(r.reason)+"</code></p>":"")+
      "<h3>"+esc(t.next)+"</h3><p>"+esc(next)+"</p></section>";
  }
  function renderRegistry(){
    var q=document.getElementById("search").value.toLowerCase(), t=STR[lang];
    var html=ORGS.filter(function(o){
      return !q||(o.name+" "+o.id+" "+(o.aliases||[]).join(" ")+" "+o.category).toLowerCase().indexOf(q)>=0;
    }).map(function(o){
      var phones=(o.phoneNumbers||[]).map(function(p){return "<li><code>"+esc(p.number)+"</code> — "+esc(p.label)+"</li>";}).join("");
      var sources=(o.sources||[]).map(function(s){return '<a href="'+esc(s.url)+'" rel="noopener noreferrer">'+esc(t.source)+"</a>";}).join(" · ");
      return '<article class="org"><h3>'+esc(o.name)+'</h3><p class="muted">'+esc(o.category)+" · "+esc(t.verified)+" "+esc(o.lastVerified)+" · "+sources+"</p>"+
        "<p>"+esc(t.domains)+": "+(o.domains||[]).map(function(d){return "<code>"+esc(d)+"</code>";}).join(" ")+"</p>"+
        (phones?"<p>"+esc(t.phones)+":</p><ul>"+phones+"</ul>":'<p class="muted">'+esc(t.noPhone)+"</p>")+"</article>";
    }).join("");
    document.getElementById("registry").innerHTML=html||'<p class="muted">—</p>';
  }
  function applyLang(){
    document.documentElement.lang=lang==="hi"?"hi":"en";
    document.querySelectorAll("[data-i18n]").forEach(function(el){el.textContent=STR[lang][el.getAttribute("data-i18n")];});
    document.getElementById("langBtn").textContent=lang==="en"?"हिंदी में देखें":"View in English";
    renderResult(); renderRegistry();
  }
  document.getElementById("checkBtn").addEventListener("click",renderResult);
  document.getElementById("input").addEventListener("keydown",function(e){if(e.key==="Enter")renderResult();});
  document.getElementById("search").addEventListener("input",renderRegistry);
  document.getElementById("langBtn").addEventListener("click",function(){lang=lang==="en"?"hi":"en";applyLang();});
  document.getElementById("largeBtn").addEventListener("click",function(){
    var on=document.body.classList.toggle("large"); this.setAttribute("aria-pressed",on?"true":"false");
  });
  applyLang();
})();
