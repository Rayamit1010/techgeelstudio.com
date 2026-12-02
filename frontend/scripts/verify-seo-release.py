"""Check customer-facing static output after NEXT_EXPORT=true npm run build."""
from html.parser import HTMLParser
from pathlib import Path
import html,json,xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]/'out'
class Page(HTMLParser):
 def __init__(self,path):
  super().__init__();self.h1=[];self.title=[];self.text=[];self.links=[];self.canonical=[];self.schemas=[];self.in_h1=False;self.in_title=False;self.script=False;self.jsonld=False;self.buf='';self.feed(path.read_text())
 def handle_starttag(self,t,a):
  a=dict(a)
  if t=='h1':self.in_h1=True;self.h1.append('')
  if t=='title':self.in_title=True
  if t=='a':self.links.append(a.get('href',''))
  if t=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href',''))
  if t=='script':self.script=True;self.jsonld=a.get('type')=='application/ld+json';self.buf=''
 def handle_endtag(self,t):
  if t=='h1':self.in_h1=False
  if t=='title':self.in_title=False
  if t=='script':
   if self.jsonld:self.schemas.append(json.loads(self.buf))
   self.script=False;self.jsonld=False
 def handle_data(self,s):
  if self.script:
   if self.jsonld:self.buf+=s
   return
  self.text.append(s)
  if self.in_h1:self.h1[-1]+=s
  if self.in_title:self.title.append(s)
 def alltext(self):return ' '.join(self.text)
def page(path):return Page(ROOT/path/'index.html')

count=0
for slug in ['conversion-tracking','google-shopping','website-maintenance']:
 p=page('services/'+slug)
 assert len(p.h1)==1,(slug,p.h1)
 assert p.canonical==['https://techgeekstudio.com/services/'+slug+'/'],p.canonical
 assert len(''.join(p.title))>15
 services=[s for s in p.schemas if s.get('@type')=='Service']
 assert len(services)==1,(slug,'duplicate/missing Service schema')
 assert services[0]['name']==p.h1[0].strip(),(slug,services[0]['name'],p.h1)
 assert sum(s.get('@type')=='BreadcrumbList' for s in p.schemas)==1
 assert any(u.startswith('/contact/?service=') for u in p.links),(slug,'missing scoped enquiry CTA')
 assert 'Common Questions' in p.alltext()
 count+=1
hub=page('services')
for slug in ['conversion-tracking','google-shopping','website-maintenance']:
 assert '/services/'+slug+'/' in hub.links
count+=1
email=page('services/email-marketing').alltext()
assert 'How much does email marketing cost?' in email
assert 'Local SEO for Dentists in India' not in email
assert 'How many blog posts' not in email
count+=1
assert 'Multichannel PPC' in ''.join(page('services/ppc').title)
assert '10x+ ROAS' not in page('services/ppc').alltext()
assert '10x+ ROAS' not in page('services/google-ads').alltext()
count+=1
article=page('blog/technical-seo-audit-checklist-for-growing-websites-Fv7V').alltext()
assert 'INP ≤ 200 ms' in article
assert 'FID < 100' not in article
count+=1
urls=[e.text.rstrip('/') for e in ET.parse(ROOT/'sitemap.xml').iter() if e.tag.endswith('}loc')]
for slug in ['conversion-tracking','google-shopping','website-maintenance','ai-search-visibility']:
 assert urls.count('https://techgeekstudio.com/services/'+slug)==1
count+=1
print(json.dumps({'status':'passed','checks':count,'scope':'static SEO, structured data, FAQ content, commercial links, tracking enquiry routes and sitemap','live_form_delivery':'not tested'},indent=2))
