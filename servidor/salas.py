"""Salas de sete agentes. As rotas são chamadas sob o lock do servidor."""
import time, secrets, random, json, sys
from pathlib import Path
ROOMS={}
CAPACITY=7
ROOT=Path(getattr(sys, '_MEIPASS', Path(__file__).resolve().parents[1]))/'web'
COSTS=json.loads((ROOT/'precos.json').read_text(encoding='utf-8'))
PLAYABLE_IDS=tuple(i for i,cost in enumerate(COSTS) if 1<=cost<=5)
BY_COST={cost:tuple(i for i in PLAYABLE_IDS if COSTS[i]==cost) for cost in range(1,6)}
SHOP_ODDS=[[100, 0, 0, 0, 0], [100, 0, 0, 0, 0], [75, 25, 0, 0, 0], [55, 30, 15, 0, 0], [45, 33, 20, 2, 0], [30, 40, 25, 5, 0], [16, 30, 43, 10, 1], [15, 20, 32, 30, 3], [10, 17, 25, 33, 15], [5, 10, 20, 40, 25]]
BOT_NAMES=['Vega','Nebulosa','Sentinela','Echo','Orion','Espectro','Mercúrio']
def agent(name,bot=False):
    return dict(name=name,bot=bot,hp=100,pieces=[],token=None if bot else secrets.token_urlsafe(22),seen=time.monotonic())
def roster(r):
    return [{k:p[k] for k in ('name','bot','hp')} for p in r['players']]
def human(r):
    return [i for i,p in enumerate(r['players']) if p['hp']>0 and not p['bot']]
def alive(r):
    return [i for i,p in enumerate(r['players']) if p['hp']>0]
# Dados de composição extraídos de roster e traitDefs. O estoque inclui reservas e vitrines.
from collections import Counter
POOL=(0,30,25,18,10,9)
XP=(0,2,2,6,10,20,36,60,68,68)
HEROES=[[[0, 5], 'Lutador', 1], [[0, 35], 'Mago', 9], [[0, 4], 'Brutamonte', 1], [[0, 5], 'Lutador', 1], [[0, 7, 29, 39], 'Lutador', 1], [[6, 25, 21, 38], 'Lutador', 1], [[0, 14], 'Mago', 9], [[0, 5, 22], 'Atirador', 8], [[1, 24], 'Mago', 9], [[1, 9, 27, 36], 'Lutador', 1], [[23, 24], 'Brutamonte', 1], [[1, 23], 'Lutador', 1], [[1, 23], 'Lutador', 1], [[1, 3], 'Mago', 9], [[1, 24], 'Mago', 9], [[21, 28], 'Lutador', 1], [[2, 28], 'Atirador', 7], [[2, 32, 43], 'Atirador', 8], [[2, 31], 'Lutador', 1], [[2, 26], 'Brutamonte', 1], [[2, 32, 42], 'Brutamonte', 1], [[2, 31], 'Mago', 9], [[3, 35], 'Lutador', 1], [[3, 20], 'Mago', 9], [[3, 34], 'Mago', 9], [[3, 22], 'Brutamonte', 1], [[4, 19], 'Lutador', 1], [[4, 19], 'Lutador', 1], [[4, 19], 'Brutamonte', 1], [[4, 19, 31], 'Lutador', 1], [[0, 5], 'Atirador', 7], [[5, 22], 'Lutador', 1], [[1, 23, 41], 'Lutador', 1], [[], 'Hydra', 2], [[6, 31], 'Lutador', 1], [[7, 30], 'Brutamonte', 1], [[8, 17], 'Lutador', 1], [[10, 9], 'Brutamonte', 1], [[11, 31], 'Lutador', 1], [[19, 4], 'Atirador', 7], [[18, 17], 'Brutamonte', 1], [[15, 17], 'Mago', 9], [[6, 5], 'Lutador', 1], [[7, 30], 'Brutamonte', 1], [[8, 17], 'Lutador', 1], [[10, 34], 'Lutador', 1], [[11, 29], 'Mago', 9], [[19, 31], 'Lutador', 1], [[18, 22], 'Atirador', 8], [[14, 13], 'Mago', 9], [[16, 17], 'Lutador', 1], [[13, 28], 'Atirador', 8], [[6, 28], 'Mago', 9], [[7, 4], 'Lutador', 1], [[10, 24], 'Lutador', 1], [[13, 31], 'Lutador', 1], [[17, 11], 'Brutamonte', 1], [[16, 29], 'Brutamonte', 1], [[12, 30], 'Mago', 9], [[8, 3, 37], 'Lutador', 3], [[9, 28], 'Atirador', 8], [[9, 28], 'Atirador', 7], [[9, 27], 'Lutador', 1], [[11, 29], 'Atirador', 7], [[5, 11], 'Atirador', 8], [[13, 22], 'Lutador', 3], [[14, 13], 'Mago', 9], [[18, 33], 'Lutador', 1], [[18, 29], 'Brutamonte', 1], [[20, 3], 'Brutamonte', 1], [[12, 29], 'Lutador', 1], [[12, 33], 'Lutador', 1], [[15, 28], 'Mago', 9], [[18, 25], 'Lutador', 1], [[19, 31], 'Lutador', 1], [[17, 28], 'Atirador', 7], [[14, 21], 'Mago', 9], [[16, 21, 24], 'Lutador', 1], [[7, 29], 'Brutamonte', 1], [[7, 26], 'Brutamonte', 1], [[15, 2], 'Mago', 9], [[11, 21, 29], 'Mago', 9], [[12, 34], 'Mago', 9], [[12, 30], 'Lutador', 1], [[13, 3], 'Lutador', 1], [[18, 14], 'Mago', 9], [[25, 20], 'Mago', 9], [[20, 25], 'Mago', 9], [[25, 26], 'Brutamonte', 1], [[19, 30], 'Lutador', 1], [[8, 20], 'Lutador', 1], [[9, 27, 40], 'Lutador', 3], [[10, 23], 'Mago', 9], [[1, 35], 'Mago', 9], [[4, 26], 'Mago', 9]]
GATES=[[3, 5, 7, 9], [3, 5, 7, 9], [2, 4, 6], [2, 4, 6], [2, 4, 6], [2, 4, 6], [2, 4], [2, 4, 6], [2, 4], [2, 4, 6], [2, 3, 4], [2, 4, 6], [2, 3, 5], [2, 4, 6], [2, 3, 5], [2, 3], [2, 3], [2, 4, 6], [2, 4, 6], [2, 4, 6], [2, 4], [2, 4, 5], [2, 3, 5], [2, 3, 5], [2, 3, 5], [2, 3, 5], [2, 4], [2, 3], [2, 4, 6], [2, 4, 6], [2, 3, 5], [2, 4, 6], [2], [2], [2, 3], [3], [1], [1], [1], [1], [1], [1], [1], [1]]
GEAR={'Brutamonte':[17,20,18,23,29,19],'Lutador':[21,13,43,37,9],'Mago':[34,30,16,33,25,44],'Atirador':[32,15,36,40,14,9]}
def bot_level(n,ceiling=10):
    return min(ceiling,sum(n>=k for k in (1,2,3,5,8,13,16,20,27,35)))

def used_copies(p):
    if not p['bot'] and 'stock' in p:
        return p['stock']
    return [u['id'] for u in p['pieces'] for _ in range(3**(u['star']-1))]+p.get('reserve',[])

def stock_left(players,owner,owned):
    used=Counter(owned)
    for p in players:
        if p is not owner and p['hp']>0:used.update(used_copies(p))
    return {i:POOL[COSTS[i]]-used[i] for i in PLAYABLE_IDS}

def offers(level,left,completed=()):
    # O bloqueio é local à loja. Outros jogadores ainda têm acesso às cópias.
    for i in completed:left[i]=0
    counts=[sum(max(0,left[i]) for i in group) for group in BY_COST.values()]
    result=[]
    for _ in range(5):
        odds=[w if count else 0 for count,w in zip(counts,SHOP_ODDS[level-1])]
        if not sum(odds):break
        cost=random.choices(range(1,6),weights=odds)[0]
        group=BY_COST[cost]
        hero=random.choices(group,weights=[max(0,left[i]) for i in group])[0]
        left[hero]-=1
        counts[cost-1]-=1
        result.append(hero)
    return result

def market(p,players,data):
    level,serial,owned=data.get('level'),data.get('serial'),data.get('owned')
    if type(serial)!=int or type(level)!=int or not 1<=level<=10 or not valid_stock(owned):
        return 400,{'error':'Pedido de loja inválido.'}
    if p.get('serial')==serial:return 200,{'shop':p['shop']}
    if serial!=p.get('serial',0)+1:return 409,{'error':'Loja fora de sequência.'}
    left=stock_left(players,p,owned)
    if min(left.values())<0:return 409,{'error':'Sem cópias disponíveis.'}
    completed=data.get('completed',[])
    if not valid_stock(completed):return 400,{'error':'Lista de promoções inválida.'}
    blocked={i for i,n in Counter(owned).items() if n>=9}
    shop=offers(level,left,blocked.union(completed))
    p.update(stock=owned+shop,shop=shop,serial=serial)
    return 200,{'shop':shop}

def valid_stock(ids):
    return isinstance(ids,list) and len(ids)<=340 and all(type(i)==int and i in PLAYABLE_IDS for i in ids)

def team_value(ids):
    distinct=set(ids)
    counts=Counter(t for i in distinct for t in HEROES[i][0])
    score=sum(COSTS[i]*.78 for i in distinct)
    front=sum(HEROES[i][2]<=2 for i in distinct)
    if 0<front<len(ids):score+=3
    if len(ids)>=5 and 2<=front<=len(ids)-2:score+=1.8
    for t,n in counts.items():
        if GATES[t][0]>1:score+=min(2,n-1)*.48+3.5*sum(k<=n for k in GATES[t])
    return score

def spend_bot(p,players,floor):
    field=p['pieces']
    reserve=p['reserve']
    shop=offers(p['level'],stock_left(players,p,used_copies(p)),[u['id'] for u in field if u['star']==3])
    while shop:
        ids=[u['id'] for u in field]
        base=team_value(ids)
        best=(0,None,None)
        for i in shop:
            price=COSTS[i]
            if price>p['gold']:continue
            if i in ids:
                u=field[ids.index(i)]
                copies=3**(u['star']-1)+reserve.count(i)
                if copies>=(9 if price<=3 and p['plan']==0 else 3):continue
                if copies%3!=2 and sum(q//3+q%3 for q in Counter(reserve).values())>=9:continue
                if copies%3!=2 and p['gold']-price<floor and not (p['prepared']<8 and p['gold']>=price+2 and price==1):continue
                score=6 if copies%3==2 else 1.2
                if score>best[0]:best=(score,i,None)
            elif len(ids)<p['level']:
                score=12+team_value(ids+[i])-base
                if score>best[0]:best=(score,i,None)
            else:
                for j,u in enumerate(field):
                    if u['star']>1 or p['gold']-price+COSTS[u['id']]<floor:continue
                    score=team_value(ids[:j]+[i]+ids[j+1:])-base-.65-(u['id'] in reserve)
                    if score>best[0]:best=(score,i,j)
        _,i,j=best
        if i is None:break
        if j is not None:
            old=field.pop(j)['id']
            p['gold']+=COSTS[old]*(1+reserve.count(old))
            reserve[:]=[x for x in reserve if x!=old]
        p['gold']-=COSTS[i]
        shop.remove(i)
        if i not in ids:field.append(dict(id=i,star=1,gear=[]))
        else:
            u=field[ids.index(i)]
            reserve.append(i)
            if reserve.count(i)==2*3**(u['star']-1):
                u['star']+=1
                reserve[:]=[x for x in reserve if x!=i]

def bot_board(p,n,ceiling=10,players=()):
    p['bot']=True
    p.setdefault('hp',100)
    p.setdefault('seat',0)
    if 'prepared' not in p:
        p.update(prepared=1,level=1,xp=0,gold=3,streak=0,reserve=[],plan=(p['seat']-1)%3)
        if not p['pieces']:
            starter=offers(1,stock_left(players,p,[]))[0]
            p['pieces']=[dict(id=starter,star=1,pos=3,gear=[])]
        else:
            p.update(level=min(ceiling,max(1,len(p['pieces']))),prepared=n-1)
    for step in range(p['prepared']+1,n+1):
        win=p.pop('result',None) if step==n else None
        if win is not None:p['streak']=max(0,p['streak'])+1 if win else min(0,p['streak'])-1
        streak=abs(p['streak'])
        p['gold']+=int(win is True)
        p['gold']+=([0,3,2,2,3,4][step] if step<=5 else 5)+min(5,p['gold']//10)+(3 if streak>=6 else 2 if streak==5 else int(streak>=2))
        p['xp']+=2
        cap=bot_level(step,ceiling)
        urgent=p['hp']<=30
        protect=0 if p['hp']<=18 else 10 if urgent else 50
        target=cap if urgent else min(cap,5+p['seat']%3 if p['plan']==0 and step<20 else 8 if p['plan']==1 and step<30 else 10)
        budget=0 if urgent else 2 if step<=9 else 10 if step<=13 else 20
        while p['level']<cap:
            needed=XP[p['level']]
            if p['xp']>=needed:
                p['xp']-=needed
                p['level']+=1
                continue
            spend=(needed-p['xp']+3)//4*4
            if p['level']>=target or p['gold']-spend<budget+2:break
            p['gold']-=spend
            p['xp']+=spend
        floor=0 if urgent else min(protect,p['gold']//10*10)
        spend_bot(p,players,floor)
        if urgent or step>=12 and (p['plan']==0 or p['level']>=(9 if p['plan']==2 else 8)):
            for _ in range(12 if urgent else 5):
                if p['gold']<protect+3:break
                p['gold']-=2
                spend_bot(p,players,floor)
        p['prepared']=step
    field=p['pieces']
    used=set()
    for u in field:
        rows=[0,1,2,3] if HEROES[u['id']][2]<=2 else [3,2,1,0]
        u['pos']=next(7*r+c for r in rows for c in (3,2,4,1,5,0,6) if 7*r+c not in used)
        used.add(u['pos'])
        u['gear']=[]
    for k in range(0 if n<4 else 1 if n==4 else min(8,max(3,2+(n-5)//3))):
        def rank(u):
            return 9*((HEROES[u['id']][2]>2)==(k%2==0))+u['star']*1.6+COSTS[u['id']]*.45-len(u['gear'])*2.3
        u=max((u for u in field if len(u['gear'])<3),key=rank,default=None)
        if not u:break
        choices=GEAR[HEROES[u['id']][1]]
        start=(p['seat']+k//2)%len(choices)
        u['gear'].append(next(i for i in choices[start:]+choices[:start] if i not in u['gear']))
    return field


def hydra_round(r):
    n=r['prepRound']
    return r['timed'] and (n<4 or (n>=11 and (n-11)%7==0))

def settle(r):
    bots=r['players']
    if hydra_round(r) and all(i in r['hydra'] for i in human(r)):
        if r['prepRound']>=11:
            r['round']+=1
        r['prepRound']+=1
        r['hydra'].clear()
        r['hydraReady'].clear()
    if r['phase']=='prep' and not hydra_round(r) and all(i in r['ready'] for i in human(r)):
        ids=alive(r);random.Random(r['seed']+r['round']).shuffle(ids)
        ceiling=max((bots[i].get('level',9) for i in human(r)),default=9)
        for i in ids:
            if bots[i]['bot']:
                bots[i]['seat']=i
                bot_board(bots[i],r['round'],ceiling,bots)
        pairs=[(ids[k],ids[k+1],False) for k in range(0,len(ids)-1,2)]
        if len(ids)%2 and len(ids)>1:pairs.append((ids[-1],ids[0],True))
        r['pairs']=pairs;r['scores']={};r['phase']='fight'
    if r['phase']=='fight':
        for k,(a,b,ghost) in enumerate(r['pairs']):
            if k not in r['scores'] and bots[a]['bot'] and (ghost or bots[b]['bot']):
                def strength(i):
                    field=bots[i]['pieces']
                    return (team_value([u['id'] for u in field])+sum(u['star']**1.6+len(u['gear']) for u in field))*random.uniform(.78,1.22)
                r['scores'][k]=(a if strength(a)>=strength(b) else b,2)
        if len(r['scores'])==len(r['pairs']):
            r['previous']={}
            prev={}
            for k,(a,b,ghost) in enumerate(r['pairs']):
                battle=dict(seats=[a,b],pieces=[bots[a]['pieces'][:],bots[b]['pieces'][:]],seed=r['seed']+r['round']*31+k,ghost=ghost)
                r['previous'][a]=battle
                if not ghost:r['previous'][b]=battle
                winner,surv=r['scores'][k];loser=b if winner==a else a
                if not (ghost and loser==b):bots[loser]['hp']=max(0,bots[loser]['hp']-5-r['round']//4-surv)
                prev[a]=winner==a
                bots[a]['result']=winner==a
                if not ghost:bots[b]['result']=winner==b
                if not ghost:prev[b]=winner==b
            r['last']=prev;r['round']+=1;r['phase']='prep';r['ready']=set()
            r['prepRound']=r['round']
    if len(alive(r))<=1:r['phase']='end'
def check_squad(units):
    if not isinstance(units,list) or len(units)>28:return False
    used=set()
    for u in units:
        if not isinstance(u,dict) or set(u)-{'sentinelPos'}!={'id','pos','star','gear'}:return False
        if 'sentinelPos' in u and (used or type(u['sentinelPos']) is not int or not 0<=u['sentinelPos']<28):return False
        if any(type(u[k]) is not int for k in ('id','pos','star')):return False
        if u['id'] not in PLAYABLE_IDS or not 0<=u['pos']<28 or u['pos'] in used or u['star'] not in (1,2,3):return False
        used.add(u['pos'])
        if not isinstance(u['gear'],list) or len(u['gear'])>3 or any(type(x)is not int or not 0<=x<=53 for x in u['gear']):return False
    return True
def action(path,data):
    now=time.monotonic()
    for key in list(ROOMS):
        if ROOMS[key]['until']<now:del ROOMS[key]
    name=' '.join(str(data.get('name','Agente')).split())[:20] or 'Agente'
    if path=='/api/create':
        if len(ROOMS)>=256:return 503,{'error':'Servidor cheio.'}
        code=secrets.token_hex(4).upper()
        while code in ROOMS:code=secrets.token_hex(4).upper()
        p=agent(name);ROOMS[code]=dict(players=[p],until=now+3600,phase='lobby',round=4,seed=secrets.randbits(30),ready=set(),last={},host=0,timed=data.get('timed') is True,hydra=set(),hydraReady=set(),prepRound=1,deadline=0)
        return 200,dict(code=code,seat=0,token=p['token'])
    code=str(data.get('code',''));r=ROOMS.get(code)
    if not r:return 404,{'error':'Sala encerrada ou código incorreto.'}
    ps=r['players']
    if path=='/api/join':
        if r['phase']!='lobby' or sum(not p['bot'] for p in ps)>=7:return 409,{'error':'A sala está cheia ou a partida começou.'}
        vacant=next((i for i,p in enumerate(ps) if p['bot']),len(ps))
        p=agent(name)
        if vacant==len(ps):ps.append(p)
        else:ps[vacant]=p
        return 200,dict(code=code,seat=vacant,token=p['token'])
    token=data.get('token')
    seat=next((i for i,p in enumerate(ps) if token and p['token']==token),None)
    if seat is None:return 403,{'error':'Sessão encerrada.'}
    p=ps[seat];p['seen']=now;r['until']=now+3600
    for q in ps:
        if not q['bot'] and now-q['seen']>180:q.update(bot=True,token=None)
    if path=='/api/market' and r['phase']=='prep' and seat not in r['ready'] and p['hp']>0:
        return market(p,ps,data)
    if path=='/api/state' and data.get('serial')==p.get('serial') and valid_stock(data.get('stock')):
        if not Counter(data['stock'])-Counter(p.get('stock',[])):p['stock']=data['stock']
    if path=='/api/leave':p.update(bot=True,token=None)
    if ps[r['host']]['bot']:r['host']=next((i for i,q in enumerate(ps) if not q['bot']),seat)
    if path=='/api/start' and seat==r['host'] and r['phase']=='lobby':
        while len(ps)<7:ps.append(agent(BOT_NAMES[len(ps)],True))
        r['phase']='prep'
    if path=='/api/ready' and r['phase']=='prep' and hydra_round(r) and data.get('round')==r['prepRound']:
        r['hydraReady'].add(seat)
    if path=='/api/hydra' and r['phase']=='prep' and hydra_round(r) and data.get('round')==r['prepRound']+1:
        if seat not in r['hydra'] and r['prepRound']>=11 and data.get('win') is False:
            p['hp']=max(0,p['hp']-2)
        r['hydra'].add(seat)
    if path=='/api/ready' and r['phase']=='prep' and not hydra_round(r) and data.get('round')==r['round'] and seat not in r['ready'] and p['hp']>0:
        pieces=data.get('pieces')
        if not check_squad(pieces):return 400,{'error':'Formação inválida.'}
        level=data.get('level',9)
        if type(level) is not int or not 1<=level<=10:return 400,{'error':'Nível inválido.'}
        p['level']=level
        p['pieces']=pieces;r['ready'].add(seat)
        if r['round']==4:p['hp']=max(94,min(100,int(data.get('hp',100))))
    if path=='/api/result' and r['phase']=='fight' and data.get('round')==r['round']:
        k=next((k for k,(a,b,g) in enumerate(r['pairs']) if a==seat or (b==seat and not g)),None)
        if k is not None and k not in r['scores']:
            a,b,_=r['pairs'][k];w=data.get('winner');surv=data.get('survivors')
            if w not in (a,b) or type(surv)is not int or not 0<=surv<=28:return 400,{'error':'Resultado inválido.'}
            r['scores'][k]=(w,surv)
    if r['phase'] not in ('lobby','end'):settle(r)
    state=dict(marketSerial=p.get('serial',0),isReady=seat in r['ready'] or seat in r['hydraReady'],market=True,boards=[q['pieces'] if q['hp'] else [] for q in ps],sentinelPlacement=True,players=roster(r),phase=r['phase'],round=r['round'],host=r['host'],won=r['last'].get(seat),ready=len(r['ready']),humans=len(human(r)))
    if r['phase']=='fight':
        for k,(a,b,g) in enumerate(r['pairs']):
            if seat==a or (seat==b and not g):
                state['battle']=dict(seats=[a,b],pieces=[ps[a]['pieces'],ps[b]['pieces']],seed=(r['seed']+r['round']*31+k),ghost=g);break
    if r['timed']:
        state['hydraReady']=len(r['hydraReady'].intersection(human(r)))
        state['prepRound']=r['prepRound']
    state['previousBattle']=r.get('previous',{}).get(seat)
    return 200,state
