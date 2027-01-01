"""Builds one page per item, the sitemap, and the Google Merchant Center feed from cards.json.
Run from the repo root after every change to cards.json:  python3 tools/build.py"""
import json, html, re, os, shutil
from datetime import date

SITE = 'https://beazerscardco.com'
items = json.load(open('cards.json'))
esc = lambda s: html.escape(str(s or ''), quote=True)

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', str(s).lower()).strip('-')[:70]

def url(i):
    return f"/item/{i['id']}-{slug(i['name'] + ' ' + i['sub'])}.html"

def title(i):
    return i.get('title') or f"{i['name']} {i['sub']}".strip()

def ship(i):
    """Single item direct shipping, same rules as the cart."""
    if i.get('ship') == 'quote':
        return None
    if i['price'] <= 200 and i['kind'] != 'misc' and i['price'] >= 100:
        return 0.0
    return 5.0 if i['kind'] == 'card' else 8.0

BRANDS = ['Topps', 'Bowman', 'Panini', 'Donruss', 'Prizm', 'Leaf', 'Wild Card', 'Upper Deck', 'Fleer', 'Score',
          'Pokemon', 'SkyBox', 'Hoops', 'Pacific', 'Collector\'s Edge', 'O-Pee-Chee', 'Hostess', 'Pro Set']
def brand(i):
    t = title(i) + ' ' + i['sub']
    for b in BRANDS:
        if b.lower() in t.lower():
            return {'Prizm': 'Panini', 'Donruss': 'Panini', 'Bowman': 'Topps', 'Hoops': 'Panini'}.get(b, b)
    return "Beazer's Card Co."

def desc(i):
    parts = [f"{i['name']}, {i['sub']}."]
    if i.get('year'): parts.append(f"Year: {i['year']}.")
    if i.get('team'): parts.append(f"Team: {i['team']}.")
    if i.get('cond'): parts.append(f"Condition: {i['cond']}.")
    if i['kind'] == 'signed': parts.append('Authentic autograph with certificate of authenticity as described.')
    parts.append('Ships from Florida in a penny sleeve and top loader (cards) or a protective mailer. '
                 'Bundle discounts and combined shipping when you buy direct. 30 day returns.')
    return ' '.join(parts)

HEAD = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="darkreader-lock">
<title>{t}</title><meta name="description" content="{d}">
<link rel="canonical" href="{u}"><link rel="icon" href="/icon.png">
<meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:image" content="{img}"><meta property="og:url" content="{u}">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:dark;-webkit-text-size-adjust:100%;text-size-adjust:100%;--bg:#121214;--panel:#1b1b1f;--line:#2c2c33;--ink:#f3f1ea;--mute:#a7a5a0;--gold:#d4a73c;--gold2:#f2d27a;--silver:#c9ccd2}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif}}
a{{color:var(--gold2)}}
.top{{display:flex;align-items:center;gap:10px;padding:12px max(4vw,14px);border-bottom:1px solid var(--line);text-decoration:none}}
.top img{{width:40px;height:40px;border-radius:50%}}.top b{{font-family:Cinzel,serif;color:var(--gold2);font-size:18px;line-height:1.1}}.top small{{display:block;font:13px Inter,sans-serif;color:var(--mute)}}
main{{max-width:960px;margin:0 auto;padding:20px max(4vw,14px) 40px}}
h1{{font-family:Cinzel,serif;font-size:clamp(22px,5vw,32px);line-height:1.2;margin:0 0 4px}}
h2{{font-family:Cinzel,serif;color:var(--gold2);font-size:20px;margin:28px 0 8px}}
.sub{{color:var(--mute);margin:0 0 12px}}
.grid{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px}}@media(max-width:720px){{.grid{{grid-template-columns:1fr}}}}
.gal{{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory}}.gal img{{width:100%;flex:0 0 100%;scroll-snap-align:start;border-radius:12px;background:var(--panel);object-fit:contain;max-height:72vh}}
.price{{font:700 30px Inter,sans-serif;color:var(--gold2);margin:10px 0}}
dl{{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:12px 0}}dt{{color:var(--mute)}}dd{{margin:0}}
.btn{{display:block;text-align:center;padding:13px 16px;border-radius:12px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600;margin:8px 0;background:var(--panel)}}
.gold{{background:linear-gradient(180deg,var(--gold2),var(--gold) 55%,#a87a22);color:#1a1405;border:0}}
.note{{color:var(--mute);font-size:14px}}
.foot{{border-top:1px solid var(--line);padding:22px max(4vw,14px);color:var(--mute);font-size:14px;text-align:center}}.foot b{{display:block;color:var(--gold2);font-family:Cinzel,serif}}
</style>{ld}</head><body>
<a class="top" href="/"><img src="/icon.png" alt=""><b>Beazer's Card Co.<small>Built for the Chase.</small></b></a>
<main>'''

FOOT = '''</main>
<footer class="foot"><b>Beazer's Card Co.</b>Built for the Chase.<br>
<a href="/">Shop all items</a> · <a href="/returns.html">Returns</a> · <a href="/contact.html">Contact</a> · <a href="mailto:sales@beazerscardco.com">sales@beazerscardco.com</a></footer>
</body></html>'''

RETURN_LD = {"@type": "MerchantReturnPolicy", "applicableCountry": "US", "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
             "merchantReturnDays": 30, "returnMethod": "https://schema.org/ReturnByMail", "returnFees": "https://schema.org/ReturnShippingFees"}

def page(i):
    u = SITE + url(i); imgs = [SITE + '/' + s for s in i['img']]; s = ship(i)
    offer = {"@type": "Offer", "price": f"{i['price']:.2f}", "priceCurrency": "USD", "availability": "https://schema.org/InStock",
             "itemCondition": "https://schema.org/NewCondition" if i['kind'] == 'sealed' else "https://schema.org/UsedCondition",
             "url": u, "hasMerchantReturnPolicy": RETURN_LD}
    if s is not None:
        offer["shippingDetails"] = {"@type": "OfferShippingDetails", "shippingRate": {"@type": "MonetaryAmount", "value": f"{s:.2f}", "currency": "USD"},
                                    "shippingDestination": {"@type": "DefinedRegion", "addressCountry": "US"},
                                    "deliveryTime": {"@type": "ShippingDeliveryTime", "handlingTime": {"@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY"},
                                                     "transitTime": {"@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY"}}}
    ld = {"@context": "https://schema.org", "@type": "Product", "name": title(i), "image": imgs, "description": desc(i), "sku": i['id'],
          "brand": {"@type": "Brand", "name": brand(i)}, "offers": offer}
    rows = ''.join(f'<dt>{k}</dt><dd>{esc(v)}</dd>' for k, v in [('Year', i.get('year')), ('Team', i.get('team')), ('Category', i['sport']), ('Condition', i.get('cond'))] if v)
    shipline = 'Message me for a shipping price.' if s is None else ('Free US shipping on this item.' if s == 0 else f'US shipping ${s:.2f}, or free on direct orders of $100+ after bundle discount.')
    other = ''
    if i.get('ebay'): other += f'<a class="btn" href="{esc(i["ebay"])}" rel="noopener">Buy on eBay</a>'
    if i.get('collx'): other += f'<a class="btn" href="{esc(i["collx"])}" rel="noopener">Buy on CollX</a>'
    body = f'''<div class="grid"><div class="gal">{''.join(f'<img src="/{esc(p)}" alt="{esc(i["name"])} photo {k+1}">' for k, p in enumerate(i['img']))}</div>
<div><h1>{esc(i['name'])}</h1><p class="sub">{esc(i['sub'])}</p><div class="price">${i['price']:,.2f}</div>
<dl>{rows}</dl>
<a class="btn gold" href="/#buy-{esc(i['id'])}">{'Buy direct (get a shipping quote)' if s is None else 'Buy now with PayPal'}</a>
<a class="btn" href="/#item-{esc(i['id'])}">Add to cart for bundle savings</a>{other}
<p class="note">{shipline} Ships from Florida within 1 business day. 30 day returns (<a href="/returns.html">details</a>). Buy 2 items save 10%, 3 save 15%, 4 or more save 20% when you buy direct.</p>
<p>{esc(desc(i))}</p></div></div>'''
    return HEAD.format(t=esc(title(i) + " | Beazer's Card Co."), d=esc(desc(i)[:300]), u=u, img=imgs[0],
                       ld='<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>') + body + FOOT

def simple(name, t, body):
    open(name, 'w').write(HEAD.format(t=esc(t), d=esc(t), u=f'{SITE}/{name}', img=SITE + '/og.jpg', ld='') + body + FOOT)

shutil.rmtree('item', ignore_errors=True); os.makedirs('item')
for i in items:
    open('.' + url(i), 'w').write(page(i))

simple('returns.html', "Returns and Shipping | Beazer's Card Co.", '''<h1>Returns and Shipping</h1>
<h2>Returns</h2><p>Returns are accepted within 30 days of delivery. The item must come back in the same condition it was sent, in its original sleeve, top loader or packaging. The buyer pays return shipping.</p>
<p>To start a return, email <a href="mailto:sales@beazerscardco.com">sales@beazerscardco.com</a> with your order details. Once the item arrives back and is checked, you get a full refund of the item price to your original payment method, usually within 3 business days. Exchanges are not offered, since most items are one of a kind.</p>
<p>If an item arrives damaged or not as described, contact me and I will make it right, including return shipping.</p>
<h2>Shipping</h2><p>US shipping only. Orders ship from Florida within 1 business day of payment. Cards ship in a penny sleeve and top loader; memorabilia ships in a protective mailer.</p>
<p>Direct orders: $5 shipping for cards only, $8 with a jersey or larger item, and free shipping on orders of $100 or more after bundle discount (items over $200 and Misc items excluded). Some large items need a shipping quote.</p>
<p>Orders placed on eBay or CollX follow that site's checkout, shipping and return terms.</p>''')

simple('contact.html', "Contact | Beazer's Card Co.", '''<h1>Contact</h1>
<p>Beazer's Card Co. is a veteran owned sports card and memorabilia shop based in Florida.</p>
<p><b>Email:</b> <a href="mailto:sales@beazerscardco.com">sales@beazerscardco.com</a></p>
<p><b>Facebook:</b> <a href="https://www.facebook.com/share/1K6WUukMj2/" rel="noopener">Message me on Facebook</a></p>
<p><b>eBay:</b> <a href="https://www.ebay.com/usr/beazerscardco" rel="noopener">beazerscardco</a> · <b>CollX:</b> <a href="https://share.collx.app/BeazersCardCo" rel="noopener">BeazersCardCo</a></p>
<p>I usually reply within one day. Questions about an item, combined shipping or a bundle deal are always welcome.</p>''')

today = date.today().isoformat()
urls = [SITE + '/', SITE + '/returns.html', SITE + '/contact.html'] + [SITE + url(i) for i in items]
open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join(f'  <url><loc>{esc(u)}</loc><lastmod>{today}</lastmod></url>\n' for u in urls) + '</urlset>\n')

clean = lambda s: re.sub(r'[\t\r\n]+', ' ', str(s))
cols = ['id', 'title', 'description', 'link', 'image_link', 'additional_image_link', 'price', 'availability', 'condition', 'brand', 'identifier_exists', 'shipping', 'product_type']
lines = ['\t'.join(cols)]
for i in items:
    s = ship(i)
    if s is None: continue
    lines.append('\t'.join(clean(v) for v in [i['id'], title(i)[:150], desc(i), SITE + url(i), SITE + '/' + i['img'][0], ','.join(SITE + '/' + p for p in i['img'][1:]),
        f"{i['price']:.2f} USD", 'in_stock', 'new' if i['kind'] == 'sealed' else 'used', brand(i), 'no', f"US:::{s:.2f} USD",
        f"Sports Collectibles > {i['sport']}"]))
open('feed.tsv', 'w').write('\n'.join(lines) + '\n')
print(len(items), 'pages,', len(lines) - 1, 'feed rows')
