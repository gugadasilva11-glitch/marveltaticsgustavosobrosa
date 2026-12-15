const itemNames=`Lâmina de Adamantium|Placa de Vibranium|Soro do Supersoldado|Fragmento de Cristal Místico|Tecido de Uru Encantado|Servo de Combate Stark|Luva Tática da S.H.I.E.L.D.|Fragmento de Energia|ISO-8 Instável|Espada de Ébano|Centelha da Fênix|Sinal de Avante, Vingadores!|Conversor de Energia da Vampira|Simbionte Venom|Protocolo Hulkbuster|Programa de Mira do Mercenário|Bobina de Recarga Repulsora|Traje Cinético de Wakanda|Blindagem Incendiária de Muspelheim|Projetor de Campo da Mulher Invisível|Blindagem Adaptativa de Ultron|Armadura Mark VII Adaptativa|Emissor de Pulso Inibidor|Núcleo Criogênico do Homem de Gelo|Infusão Gama|Marca do Motoqueiro Fantasma|Anel de Portal de Kamar-Taj|Chamariz Modelo de Vida|Amuleto de Proteção de Agamotto|Enxame de Nanomédicos Stark|Coroa de Feiticeira Escarlate|Chicote Elétrico de Whiplash|Motor de Aceleração do Mercúrio|Manopla do Poder Cósmico|Cajado de Loki|Égide de Asgard|Flecha Yaka de Yondu|Elmo do Fanático|Fonte de Energia de Asgard|Mira de Longo Alcance do Gavião|Munição Perfurante do Justiceiro|Bobina de Electro|Bolsa de Truques da Gata Negra|Punho de Khonshu|Reator Stark|Cartão dos Vingadores|Distintivo da S.H.I.E.L.D.|Insígnia dos Defensores|Uniforme de Moléculas Instáveis|Comunicador do Instituto Xavier|Patch dos Guardiões da Galáxia|Distintivo da X-Force|Selo de Wakanda|Helicarrier da S.H.I.E.L.D.`.split('|');
function itemIcon(name){return '<img src="item-'+itemNames.indexOf(name)+'.webp" alt="">'}
document.getElementById('armory').onclick=()=>{
 const sections=[['Componentes',0,9],['Equipamentos',9,45],['ISO-8 e emblemas',45,54]];
 const el=document.getElementById('inside');
 el.innerHTML='<h2>Arsenal</h2>'+sections.map(([title,a,b])=>'<section><h3>'+title+'</h3><div class="itemGrid">'+itemNames.slice(a,b).map((n,i)=>'<button type="button" class="itemTile" data-item="'+(a+i)+'" aria-pressed="false">'+itemIcon(n)+'<span>'+n+'</span></button>').join('')+'</div></section>').join('');
 const detail=document.createElement('div');detail.className='itemDetail';detail.hidden=true;detail.setAttribute('aria-live','polite');
 for(const b of el.querySelectorAll('.itemTile'))b.onclick=()=>{
  const id=Number(b.dataset.item);
  const closing=b.getAttribute('aria-pressed')==='true';
  for(const tile of el.querySelectorAll('.itemTile'))tile.setAttribute('aria-pressed',String(tile===b&&!closing));
  detail.hidden=closing;if(closing)return;
  detail.innerHTML=itemDetail(id);
  detail.remove();
  const row=[...b.parentElement.children].filter(tile=>tile.offsetTop===b.offsetTop);
  row.at(-1).after(detail);
  detail.scrollIntoView({block:'nearest'});
 };
 document.getElementById('modal').showModal()
};
