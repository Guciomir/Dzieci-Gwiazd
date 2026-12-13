(() => {
    const root = document.getElementById('harvest-calculator');
    const panels = [...document.querySelectorAll('section[role="tabpanel"]')];
    const names = panels.map(p => p.querySelector('h3').textContent);
    const skills = ['Arcana','Survival','Religion','Investigation','Survival','Arcana','Arcana','Religion','Medicine','Medicine','Survival','Nature','Nature','Medicine'];
    root.innerHTML = `<h3>Kalkulator harvestingu</h3>
    <p>Wybierz komponenty dostępne u stworzenia według MG. Każda zaznaczona pozycja oznacza jeden komponent. Zestaw wybierz przed testami.</p>
    <div class="harvest-fields"><label>Typ stworzenia <select id="hc-type">${names.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select></label>
    <label>Rozmiar <select id="hc-size">${['Tiny','Small','Medium','Large','Huge','Gargantuan'].map((n,i)=>`<option value="${i}" ${i===2?'selected':''}>${n}</option>`).join('')}</select></label>
    <label>CR (opcjonalnie, dla esencji) <input id="hc-cr" type="number" min="0" step="0.125" placeholder="np. 5"></label></div>
    <p id="hc-rules"></p><div id="hc-components"></div>
    <div id="hc-total" role="status" aria-live="polite"></div>
    <label>Suma wyników obu testów (opcjonalnie) <input id="hc-roll" type="number" step="1" placeholder="Wpisz po rzutach"></label>
    <p id="hc-result"></p><button type="button" id="hc-reset">Wyczyść wybór</button>`;
    const get = id => document.getElementById('hc-'+id);
    const number = n => new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(n);
    function render() {
        const type = +get('type').value;
        const items = [];
        for (const row of panels[type].querySelectorAll('tbody tr')) {
            const cells = row.querySelectorAll('td');
            const dc = +cells[0].textContent;
            for (const name of cells[1].textContent.split(', ')) items.push({name,dc});
        }
        const crText = get('cr').value;
        const cr = +crText;
        if(crText !== '' && cr >= 3) {
            const tier = cr < 7 ? 0 : cr < 12 ? 1 : cr < 18 ? 2 : cr < 25 ? 3 : 4;
            items.push({name:['Frail','Robust','Potent','Mythic','Deific'][tier]+' essence',dc:[25,30,35,40,50][tier],essence:true});
        }
        get('components').replaceChildren();
        for(const item of items) {
            const label = document.createElement('label'); label.className='harvest-choice';
            const box = document.createElement('input'); box.type='checkbox'; box.dataset.dc=item.dc;
            box.dataset.name=item.name; box.dataset.essence=String(!!item.essence);
            label.append(box, document.createTextNode(` ${item.name} - DC ${item.dc}`));
            get('components').append(label);
        }
        get('roll').value='';
        update();
    }
    function update() {
        const type = +get('type').value, size = +get('size').value;
        const selected = [...get('components').querySelectorAll('input:checked')];
        const dc = selected.reduce((sum,b)=>sum + +b.dataset.dc,0);
        const multiplier = type===1 ? .5 : [2,4,5,7].includes(type) ? 4 : 1;
        const sellable = type!==9;
        const ordinary = selected.filter(b=>b.dataset.essence!=='true');
        const value = ordinary.reduce((sum,b)=>sum + +b.dataset.dc*2*multiplier,0);
        get('rules').textContent = `Czas: ${['5 minut','10 minut','15 minut','30 minut','2 godziny','12 godzin'][size]}. Maksimum pomocników: ${[0,1,2,4,6,10][size]}. Szacowanie: Inteligencja + ${skills[type]}. Wykrajanie: Zręczność${[0,2,5,6,7].includes(type)?' lub cecha spellcastingowa':''} + ${skills[type]}.`;
        const text = [`Wybrane komponenty: ${selected.length}. Łączne DC: ${dc}.`,
            sellable ? `Wartość komponentów do sprzedaży / craftingu: ${number(value)} gp (mnożnik x${number(multiplier)}).` : 'Komponentów humanoidów nie można sprzedać ani używać w craftingu.',
            selected.some(b=>b.dataset.essence==='true') ? 'Esencja wlicza się do DC. Jej ceny nie podano w zasadach, więc nie jest wliczana do wartości.' : '',
            selected.some(b=>/\bV\b/.test(b.dataset.name)) ? 'Wybrano Volatile (V). Sprawdź zasady niepowodzenia w zakładce tego typu stworzenia.' : '',
            [2,5,7].includes(type) ? 'Pozyskiwanie możliwe tylko po śmierci na home plane lub w magic circle.' : ''];
        get('total').textContent=text.filter(Boolean).join(' ');
        const roll = get('roll').value;
        get('result').textContent = !selected.length ? 'Zaznacz komponenty z listy.' : roll==='' ? '' : +roll>=dc ? 'Suma testów osiąga DC całego wybranego zestawu.' : 'Suma testów nie osiąga DC całego zestawu. Ustal z MG zdobyte komponenty według kolejności wyboru. Nie zmieniaj zestawu po rzucie.';
    }
    get('type').addEventListener('change',render);
    get('cr').addEventListener('input',render);
    get('size').addEventListener('change',update);
    get('components').addEventListener('change',update);
    get('roll').addEventListener('input',update);
    get('reset').addEventListener('click',()=>{get('components').querySelectorAll('input').forEach(b=>b.checked=false);get('roll').value='';update();});
    render();
})();
