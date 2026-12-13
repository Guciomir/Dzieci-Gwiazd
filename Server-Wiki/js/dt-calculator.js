(() => {
 const root=document.getElementById('dt-calculator');
 const modes={work:'Praca',learn:'Nauka',craft:'Wytwarzanie przedmiotów',copy:'Przepisywanie zaklęć',scroll:'Tworzenie zwojów',reset:'Przebudowa postaci'};
 root.innerHTML='<h3>Kalkulator DT</h3><p>Wybieraj modyfikator zapisany przy cesze ze znakiem + lub -. Przykład: DEX 14 ma modyfikator +2, INT 8 ma -1. W pracy kalkulator sam dodaje biegłość lub ekspertyzę.</p><label>Aktywność <select id="dt-mode">'+Object.entries(modes).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')+'</select></label><div id="dt-fields"></div><p id="dt-output" role="status" aria-live="polite"></p>';
 const fields=document.getElementById('dt-fields'),output=document.getElementById('dt-output');
 const num=(id,label,value=0,min='')=>`<label>${label}<input id="dt-${id}" type="number" step="1" ${min!==''?`min="${min}"`:''} value="${value}"></label>`;
 const check=(id,label)=>`<label><input id="dt-${id}" type="checkbox"> ${label}</label>`;
 const select=(id,label,options)=>`<label>${label}<select id="dt-${id}">${options.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>`;
 const val=id=>Number(document.getElementById('dt-'+id).value);
 const checked=id=>document.getElementById('dt-'+id).checked;
 const format=n=>new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(n);
 const modifier=(id,label,initial=0)=>select(id,label,Array.from({length:16},(_,i)=>[i-5,`${i-5>=0?'+':''}${i-5}`])).replace(`value="${initial}"`,`value="${initial}" selected`);
 function render(){
 const mode=document.getElementById('dt-mode').value;
 if(mode==='work')fields.innerHTML=select('kind','Rodzaj pracy',[[4,'Umiejętność'],[8,'Narzędzia']])+modifier('ability','Modyfikator cechy (np. DEX 14 to +2)',4)+select('pb','Premia z biegłości (PB)',Array.from({length:11},(_,i)=>[i+2,'+'+(i+2)]))+select('prof','Biegłość',[[0,'Brak biegłości'],[1,'Biegłość'],[2,'Ekspertyza (podwójne PB)']])+num('days','Liczba DT',1,1);
 if(mode==='learn')fields.innerHTML=select('base','Przedmiot nauki',[[15,'Język'],[20,'Narzędzia'],[20,'Broń'],[30,'Umiejętność']])+modifier('mod','Modyfikator cechy (np. INT 12 to +1)')+'<p>Język: INT; narzędzia: INT lub WIS; broń: STR lub DEX; skill: odpowiednia cecha. Tylko jedna dodatkowa umiejętność na postać, bez ekspertyzy.</p>';
 if(mode==='craft'||mode==='scroll')fields.innerHTML=num('price','Cena bazowa w GP',600,0)+check(mode==='craft'?'expert':'scribe',mode==='craft'?'Ekspertyza w narzędziach':'Order of Scribes, poziom 10+')+(mode==='scroll'?'<p>Zaklęcie musi być znane i możliwe do rzucenia. Koszt komponentów materialnych uwzględnij osobno.</p>':'');
 if(mode==='copy')fields.innerHTML=modifier('int','Modyfikator INT (np. INT 18 to +4)',4)+[1,2,3,4,5,6,7,8,9].map(level=>num('count'+level,'Liczba zaklęć poziomu '+level,0,0)+num('special'+level,'W tym zaklęcia szkoły specjalizacji (poziom '+level+')',0,0)).join('');
 if(mode==='reset')fields.innerHTML=select('change','Zmiana',[[4,'Jedna biegłość lub ekspertyza'],[6,'Minor class feature'],[8,'ASI lub Hero Feat'],[10,'Podklasa'],[0,'Całkowity reset'],[1,'Cantrip'],[2,'Zaklęcie poziomu 1-4'],[3,'Zaklęcie poziomu 5-9']])+num('levels','Liczba resetowanych poziomów (tylko całkowity reset)',1,1);
 update();
 }
 function update(){
 const inputs=[...fields.querySelectorAll('input[type="number"]')];
 if(inputs.some(i=>!i.validity.valid||i.value==='')){output.textContent='Uzupełnij poprawnie wszystkie pola liczbowe.';return;}
 const mode=document.getElementById('dt-mode').value;let dt=0,gp=0,extra='';
 if(mode==='work'){dt=val('days');const earned=val('kind')*(val('ability')+val('pb')*val('prof'))*dt;output.textContent=`Łączny bonus: ${format(val('ability')+val('pb')*val('prof'))}. Koszt: ${dt} DT. Zarobek: ${format(earned)} GP.`+(earned<0?' Ujemny wynik formuły - rozliczenie ustal z MG.':'');return;}
 if(mode==='learn'){dt=val('base')-val('mod');if(dt<1){output.textContent='Formuła daje mniej niż 1 DT. Zasady nie określają tego przypadku - ustal koszt z MG.';return;}gp=dt*10;}
 if(mode==='craft'||mode==='scroll'){gp=val('price')*(mode==='craft'&&checked('expert')?.3:.4);if(mode==='scroll'&&checked('scribe'))gp/=2;dt=Math.max(1,Math.ceil(Number((gp/60).toFixed(10))));extra=mode==='scroll'?' Komponenty materialne nie są wliczone.':'';}
 if(mode==='copy'){let count=0;for(let i=1;i<=9;i++){const n=val('count'+i),s=val('special'+i);if(s>n){output.textContent='Liczba zaklęć specjalizacji nie może przekraczać liczby zaklęć danego poziomu.';return;}count+=n;gp+=(n-s)*50*i+s*25*i;}if(count>Math.max(0,val('int'))){output.textContent='Przekroczono limit zaklęć wynikający z modyfikatora INT.';return;}dt=count?1:0;}
 if(mode==='reset'){const change=val('change');dt=change||10+val('levels');gp=change===10?300:change===0?100*val('levels'):0;extra=change===0?' Reset nie pozwala zmienić rasy.':'';}
 output.textContent=`Koszt: ${format(dt)} DT i ${format(gp)} GP.${extra}`;
 }
 document.getElementById('dt-mode').addEventListener('change',render);fields.addEventListener('input',update);fields.addEventListener('change',update);render();
})();
