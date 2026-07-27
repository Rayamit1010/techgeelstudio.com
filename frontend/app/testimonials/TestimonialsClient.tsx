"use client";
import Link from "next/link";

const testimonials = [
  { name: "Priya Sharma", role: "Founder, D2C Skincare Brand", avatar: "PS", rating: 5, category: "E-Commerce", text: "TechGeekStudio rebuilt our entire tech stack — Shopify, CRM, WhatsApp automation, and an AI support agent. Revenue grew 340% in 6 months. The team is sharp, communicates clearly, and actually delivers what they promise. Our best investment this year.", highlight: "340% revenue growth in 6 months" },
  { name: "Vikram Mehra", role: "CEO, Real Estate SaaS Platform", avatar: "VM", rating: 5, category: "Real Estate", text: "We went from ₹4,200 CPL to ₹680 CPL in 4 months. The AI lead scoring system they built is genuinely intelligent — my sales team spends their time on buyers, not tire kickers. ROI has been extraordinary.", highlight: "CPL reduced from ₹4,200 to ₹680" },
  { name: "Arun Kapoor", role: "Co-Founder, B2B SaaS Startup", avatar: "AK", rating: 5, category: "SaaS", text: "754% MQL growth in 8 months. That's the number. They cut our CAC by 77% and our churn from 22% to under 4%. The AI retention engine they built is something I've never seen from any other agency. Worth every rupee.", highlight: "754% MQL growth, 77% CAC reduction" },
  { name: "Meera Patel", role: "CMO, Fashion Brand", avatar: "MP", rating: 5, category: "E-Commerce", text: "From zero SEO presence to 85,000 monthly organic visitors in 9 months. Organic is now our #1 acquisition channel, outperforming paid ads. The content strategy and technical SEO work was exceptional.", highlight: "85K monthly organic visitors in 9 months" },
  { name: "Dr. Rajan Sinha", role: "Medical Director, Multi-City Clinic", avatar: "RS", rating: 5, category: "Healthcare", text: "Our online bookings tripled and we're ranking #1 in local search across 4 cities. The review management system alone transformed our brand reputation. Went from 3.9★ to 4.8★ on Google in 5 months.", highlight: "3× clinic bookings, #1 local rankings" },
  { name: "Arjun Desai", role: "Owner, Luxury Car Detailing Studio", avatar: "AD", rating: 5, category: "Automotive", text: "12× ROI on Google Ads. I was about to kill the ad budget — TechGeekStudio saved it and made it my most profitable channel. The landing pages they built convert at 3.2%. Night and day compared to what I had before.", highlight: "12× ad ROI in 3 months" },
  { name: "Sanjana Rao", role: "Marketing Head, EdTech Platform", avatar: "SR", rating: 5, category: "Education", text: "Enrollment costs dropped 60% and our funnel is finally working. The email nurture sequences and WhatsApp automation they set up have been running smoothly for 8 months without a single issue. Genuinely impressed.", highlight: "60% lower enrollment costs" },
  { name: "Rajesh Khanna", role: "Director, Manufacturing Company", avatar: "RK", rating: 5, category: "Manufacturing", text: "We had no digital presence worth mentioning. TechGeekStudio built our website, optimized it for B2B search, and ran LinkedIn campaigns that brought us 3 enterprise inquiries in the first month alone. Solid team.", highlight: "3 enterprise inquiries in month 1" },
  { name: "Kavya Nair", role: "CEO, Wellness Brand", avatar: "KN", rating: 5, category: "Health & Wellness", text: "The Shopify store they built is beautiful and converts. But what really sets them apart is the after-launch support — the WhatsApp flows they built bring back lapsed customers automatically. Our repeat purchase rate is up 45%.", highlight: "45% increase in repeat purchases" },
  { name: "Rohit Malhotra", role: "Founder, D2C Nutrition Brand", avatar: "RM", rating: 5, category: "E-Commerce", text: "Switched from two agencies to TechGeekStudio. Finally have one team that handles SEO, ads, and tech. Communication is excellent, reporting is transparent, and the results are consistent. Three years in and still with them.", highlight: "3-year client, consistent results" },
  { name: "Pooja Singh", role: "GM, Hotel Chain", avatar: "PS2", rating: 5, category: "Hospitality", text: "Direct bookings up 2× and OTA dependency down significantly. The direct booking optimization work they did — landing pages, Google Ads, email sequences — pays for itself every month. Best ROI on any marketing spend.", highlight: "2× direct bookings" },
  { name: "Manish Gupta", role: "Founder, PropTech Startup", avatar: "MG", rating: 5, category: "Real Estate", text: "The custom CRM they built knows our business better than we do. Lead scoring, automated follow-ups, territory assignment — all automated. Our sales team's efficiency doubled and we closed more deals with the same headcount.", highlight: "Sales efficiency doubled" },
];

const categories = ["All", "E-Commerce", "Real Estate", "SaaS", "Healthcare", "Automotive", "Education", "Manufacturing", "Hospitality"];

export default function TestimonialsClient() {
  return (
    <main>
      {/* Hero */}
      <section className="tm-hero">
        <div className="container">
          <span className="section-label">Client Reviews</span>
          <h1>What Our <span className="gradient-text-mint">Clients Say</span></h1>
          <p className="tm-hero__sub">Real feedback from real clients across industries. No cherry-picking — every client we ask for a testimonial gives us permission to share it.</p>
          <div className="tm-hero__trust">
            <div className="tm-trust-badge">
              <span className="tm-stars">★★★★★</span>
              <strong>4.9/5</strong>
              <span>Average Rating</span>
            </div>
            <div className="tm-trust-badge">
              <strong>20+</strong>
              <span>Projects Delivered</span>
            </div>
            <div className="tm-trust-badge">
              <strong>98%</strong>
              <span>Client Retention Rate</span>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Masonry Grid */}
      <section className="tm-section">
        <div className="container">
          <div className="tm-grid">
            {testimonials.map((t, i) => (
              <div key={i} className="tm-card">
                <div className="tm-card__header">
                  <div className="tm-avatar">{t.avatar.slice(0,2)}</div>
                  <div>
                    <strong className="tm-name">{t.name}</strong>
                    <span className="tm-role">{t.role}</span>
                  </div>
                  <div className="tm-rating">{"★".repeat(t.rating)}</div>
                </div>
                <p className="tm-text">&quot;{t.text}&quot;</p>
                <div className="tm-highlight">
                  <span>🏆</span>
                  <span>{t.highlight}</span>
                </div>
                <span className="tm-category-tag">{t.category}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="tm-cta-section">
        <div className="container">
          <div className="tm-cta">
            <h2>Ready to Write Your <span className="gradient-text-mint">Success Story?</span></h2>
            <p>Join the growing list of businesses that chose TechGeekStudio for real, measurable growth.</p>
            <div className="tm-cta__btns">
              <Link href="/free-audit" className="btn btn-primary">Get Free Audit 🎯</Link>
              <Link href="/portfolio" className="btn btn-outline">See Case Studies</Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .tm-hero { padding: clamp(80px, 10vw, 100px) 0 clamp(40px, 6vw, 60px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); text-align: center; }
        .tm-hero h1 { font-size: clamp(2.2rem, 4vw, 3.2rem); margin: 0.75rem 0 1.25rem; }
        .tm-hero__sub { font-size: 1.05rem; color: var(--color-text-secondary); max-width: 540px; margin: 0 auto 2.5rem; line-height: 1.7; }
        .tm-hero__trust { display: flex; justify-content: center; gap: 2.5rem; flex-wrap: wrap; }
        .tm-trust-badge { text-align: center; }
        .tm-trust-badge strong { display: block; font-size: clamp(1.8rem, 3vw, 2.4rem); font-weight: 900; color: #0AFF9D; }
        .tm-trust-badge span { display: block; font-size: 0.8rem; color: var(--color-text-secondary); }
        .tm-stars { color: #FFB800; font-size: 1.1rem; display: block; margin-bottom: 2px; }
        .tm-section { padding: clamp(56px, 8vw, 80px) 0; }
        .tm-grid { columns: 3; column-gap: 1.5rem; }
        @media (max-width: 960px) { .tm-grid { columns: 2; } }
        @media (max-width: 600px) { .tm-grid { columns: 1; } }
        .tm-card {
          break-inside: avoid; margin-bottom: 1.5rem;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px; padding: 1.75rem;
          display: flex; flex-direction: column; gap: 1rem;
          transition: border-color 0.25s, transform 0.25s;
        }
        .tm-card:hover { transform: translateY(-3px); border-color: rgba(10,255,157,0.2); }
        .tm-card__header { display: flex; align-items: center; gap: 12px; }
        .tm-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #7B2FFF, #0AFF9D); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.82rem; color: #000; flex-shrink: 0; }
        .tm-name { display: block; font-size: 0.9rem; font-weight: 700; color: var(--color-text-primary); }
        .tm-role { display: block; font-size: 0.75rem; color: var(--color-text-secondary); }
        .tm-rating { color: #FFB800; font-size: 0.85rem; margin-left: auto; flex-shrink: 0; }
        .tm-text { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.7; margin: 0; font-style: italic; }
        .tm-highlight { display: flex; align-items: center; gap: 8px; background: rgba(10,255,157,0.06); border: 1px solid rgba(10,255,157,0.15); border-radius: 8px; padding: 8px 12px; font-size: 0.78rem; font-weight: 600; color: #0AFF9D; }
        .tm-category-tag { font-size: 0.7rem; background: rgba(123,47,255,0.1); border: 1px solid rgba(123,47,255,0.2); color: #B490FF; border-radius: 20px; padding: 3px 10px; align-self: flex-start; }
        .tm-cta-section { padding: clamp(56px, 8vw, 80px) 0; }
        .tm-cta { text-align: center; max-width: 540px; margin: 0 auto; }
        .tm-cta h2 { font-size: clamp(1.8rem, 3.5vw, 2.8rem); margin-bottom: 1rem; }
        .tm-cta p { color: var(--color-text-secondary); font-size: 1rem; margin-bottom: 2rem; }
        .tm-cta__btns { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
      `}</style>
    </main>
  );
}
