import Link from 'next/link';
import {notFound} from 'next/navigation';
type Page={eyebrow:string;title:string;intro:string;blocks:[string,string][];faq?:boolean;cta?:[string,string]};
const mail=process.env.CONTACT_EMAIL||'hello@afterhours.example';
const officer=process.env.GRIEVANCE_OFFICER||'Customer Care Team',city=process.env.BUSINESS_CITY||'our registered city',business=process.env.BUSINESS_NAME||'AFTERHOURS';
const grievance=`Our grievance officer is ${officer}. Write to ${mail}. We acknowledge every complaint within 48 hours and aim to resolve it within one month.`;
const seller=[process.env.BUSINESS_NAME&&`Sold by ${process.env.BUSINESS_NAME}.`,process.env.BUSINESS_ADDRESS&&`Registered address: ${process.env.BUSINESS_ADDRESS}.`,process.env.GSTIN&&`GSTIN: ${process.env.GSTIN}.`].filter(Boolean).join(' ');
// Policy pages (shipping, returns, privacy, terms) are drafts: have them reviewed before launch.
const pages:Record<string,Page>={
 about:{eyebrow:'Our story',title:'Made for the hours after dark',intro:'AFTERHOURS began with a simple idea: the best part of the day starts when everything else goes quiet.',blocks:[
  ['What we make','Hand-poured candles in smoked glass, silk and wool pieces for slow evenings, and small objects in brass, crystal and velvet. Each one is chosen for how it looks in low light.'],
  ['How we choose','If it does not feel good at midnight, it does not make the shelf. We favour deep burgundy, warm brass and natural fabrics, and we keep every collection small.'],
  ['Our promise','Honest descriptions, clear prices with tax shown at checkout, and a real person when you write to us.']],cta:['Explore the collection','/shop']},
 contact:{eyebrow:'Contact',title:'Say hello',intro:'A question about an order, a gift or a product? Write to us and we will reply within two working days.',blocks:[
  ['Email',mail],
  ['Order help','Keep your order ID and the email you ordered with close. You can follow your parcel any time on the Track page.'],
  ['Hours','Monday to Saturday, 10am to 6pm India time.'],['Complaints and grievances',grievance],...(seller?[['Seller details',seller] as [string,string]]:[])],cta:['Track an order','/track']},
 faq:{eyebrow:'Help',title:'Questions, answered',intro:'The things people ask us most. If yours is not here, write to us.',faq:true,blocks:[
  ['How long does delivery take?','Orders in India usually arrive in about 5 days. International delivery times vary by country.'],
  ['How much is shipping?','In India it is free over ₹2,999, otherwise ₹99. International shipping is $12, free over $60.'],
  ['Which payment methods do you accept?','UPI, debit or credit card and net banking. Cash on delivery is also available within India.'],
  ['How do I track my order?','Open Track and enter your order ID and the email you used. If you have an account, your orders are listed after you log in.'],
  ['Can I cancel or change an order?','Yes. Write to us before it ships and we will cancel or change it for you.'],
  ['How do I choose a size or colour?','Pick them on the product page. Choices that are sold out are crossed out.'],
  ['What is the mystery discount?','A surprise 10, 15 or 20% off, revealed in your cart. It cannot be combined with a coupon.'],
  ['How does the mood quiz work?','Answer four picture questions and set a budget. We match you with a combo and pieces that suit your mood.']],cta:['Still need help? Contact us','/info/contact']},
shipping:{eyebrow:'Policy',title:'Shipping',intro:'How your order reaches you, and what it costs.',blocks:[
  ['Where we ship','We ship across India and to international addresses. Choose Ship to India or Ship internationally at checkout.'],
  ['Processing time','Orders are usually packed and handed to the courier within 1 to 2 working days. Orders placed on Sundays and public holidays are processed the next working day.'],
  ['Delivery times','Within India, orders usually arrive in about 5 days. International delivery times vary by country and courier.'],
  ['Shipping costs','India: free on orders of ₹2,999 or more, otherwise ₹99. International: $12, free on orders of $60 or more. The exact amount is shown before you pay.'],
  ['International duties and taxes','Your country may charge import duties or taxes on arrival. These are paid by the buyer and are not included in our prices.'],
  ['Tracking','Every order gets an ID such as AH-1A2B3C4D. Use it with your email on the Track page, or log in to see all your orders. Your order moves from Placed to Delivered, and the page shows how long is left.'],
  ['Cash on delivery','Available within India only. Please keep the exact amount ready. If deliveries are repeatedly refused, we may ask for prepayment on future orders.'],
  ['Wrong address','Please check your address and PIN code before you pay. If you notice a mistake, write to us straight away and we will try to correct it before dispatch.'],
  ['Late, damaged or missing parcels','If your parcel is late, arrives damaged, or is marked delivered but has not reached you, write to us with your order ID and we will take it up with the courier.']]},
 returns:{eyebrow:'Policy',title:'Returns and refunds',intro:'If something is not right, we will make it right.',blocks:[
  ['Return window','Most items can be returned within 7 days of delivery if they are unused, unwashed and in their original packaging.'],
  ['What cannot be returned','For hygiene and safety, candles that have been lit and gift boxes that have been opened cannot be returned. This does not affect your rights if an item is faulty.'],
  ['Combos','A combo can be returned as a complete set. Pieces cannot be returned separately because the combo is sold at a bundle price.'],
  ['How to return','Write to us within 7 days of delivery with your order ID and the item you want to return. We will confirm and send you the return instructions.'],
  ['Refunds','Once we receive and check the item, we refund what you paid for it to your original payment method, usually within 7 to 10 working days. Cash on delivery orders are refunded by bank transfer. Shipping is refunded only if the return is due to our mistake.'],
  ['Damaged, faulty or wrong item','Tell us within 48 hours of delivery and send photos of the item and its packaging. We will replace it or refund you in full, including shipping.'],
  ['Cancellations','You can cancel before your order ships by writing to us. Prepaid orders are refunded in full. Once an order has shipped, the return process above applies.'],
  ['Exchanges','Need another size or colour? Write to us. Subject to stock, we send the new item once we receive the first.'],
  ['Your rights','This policy is in addition to your rights under Indian consumer law.']]},
 privacy:{eyebrow:'Policy',title:'Privacy',intro:'We collect only what we need to deliver your order. Here is what we hold, why, and how you can control it.',blocks:[
  ['Who we are',`${business} decides why and how your personal data is used. Questions about your data go to ${mail}.`],
  ['What we collect','Account: your email and a scrambled (hashed) password. Orders: your name, phone number, delivery address, the items you bought and the order total. Newsletter: your email, only if you join. On your device: your cart, wishlist and quiz choices stay in your browser, and small cookies keep you logged in and remember your mystery discount.'],
  ['Why we use it','To process and deliver orders, send order updates, handle returns and support, prevent fraud, and meet legal duties such as tax and accounting records. We send marketing email only to people who joined the newsletter, and you can ask us to remove you at any time.'],
  ['Who we share it with','Only the services we need to run the store: our hosting and database providers, our email provider, the couriers who deliver your parcel and the payment providers who process your payment. They may use your data only to serve us. We do not sell your data.'],
  ['Payments','Card, UPI and bank details are handled by the payment provider. We never store your card details on our servers.'],
  ['Cookies and browser storage','We use only what the store needs to work: a login cookie, a cookie for your mystery discount, and browser storage for your cart and wishlist. We do not use advertising trackers.'],
  ['How long we keep it','Order records are kept for as long as the law requires for tax and accounting. Account details are kept until you ask us to delete your account. Newsletter emails are kept until you ask us to remove you.'],
  ['Your rights','Under the Digital Personal Data Protection Act, 2023, you can ask to see the personal data we hold about you, have it corrected or erased, withdraw your consent, and nominate someone to act for you. Write to us and we will respond promptly. If we do not resolve your concern, you may complain to the Data Protection Board of India.'],
  ['Children','Our store is for people aged 18 and over. We do not knowingly collect data about children.'],
  ['Complaints',grievance],
  ['Changes','If our practices change we will update this page. Last updated: December 2026.']]},
 terms:{eyebrow:'Policy',title:'Terms of sale',intro:'The simple rules of shopping with us.',blocks:[
  ['About these terms','By using this website or placing an order you agree to these terms. If you do not agree, please do not use the site.'],
  ['Who can buy','You must be 18 or older, or order together with a parent or guardian.'],
  ['Products','We try to show colours and details accurately, but screens and photos vary slightly. Candles are hand-poured, so small differences are natural.'],
  ['Prices and tax','Prices are in Indian rupees for India and US dollars for international orders. GST is added to orders in India and shown before you pay. If we make a pricing mistake, we will tell you before shipping and you may cancel for a full refund.'],
  ['Orders and payment','Placing an order is an offer to buy. It is accepted when you receive your order ID. We may cancel and fully refund an order we cannot fulfil, for example if an item is out of stock.'],
  ['Discounts','Coupons and mystery discounts cannot be combined, have no cash value and may be withdrawn at any time. A mystery discount can be used once.'],
  ['Delivery, returns and refunds','Our Shipping and Returns pages form part of these terms.'],
  ['Your account','Keep your password private. You are responsible for activity on your account. We may suspend accounts that are misused.'],
  ['Acceptable use','Please do not attempt to break the security of the site, or place orders using false details.'],
  ['Our content','The AFTERHOURS name, photographs, text and designs belong to us. Please do not copy or reuse them without written permission.'],
  ['Liability','We are not responsible for losses we could not reasonably have foreseen, or for delays beyond our control, such as courier disruption. Nothing here limits your rights under consumer law.'],
  ['Governing law',`These terms are governed by the laws of India, and the courts at ${city} have jurisdiction.`],
  ['Complaints',grievance],
  ['Changes','We may update these terms. The version on this page when you order applies to that order.']]},
 subscribed:{eyebrow:'Newsletter',title:'You are on the list',intro:'Welcome to the night. Expect first word on new candles, limited combos and the occasional surprise.',blocks:[],cta:['Back to the shop','/shop']},
 resetsent:{eyebrow:'Account',title:'Check your email',intro:'If that email has an account, a reset link is on its way. It works for one hour.',blocks:[]},
 resetfailed:{eyebrow:'Account',title:'This link has expired',intro:'That reset link is invalid or has expired. Ask for a new one and try again.',blocks:[],cta:['Reset password','/account/forgot']}};
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const p=pages[(await params).slug];if(!p)notFound();
 return <main className="mx-auto max-w-2xl px-5 pb-24 pt-32"><p className="text-xs uppercase tracking-[.3em] text-brass">{p.eyebrow}</p>
  <h1 className="mt-3 font-display text-5xl md:text-6xl">{p.title}</h1><p className="mt-5 text-lg leading-8">{p.intro}</p>
  {!!p.blocks.length&&<div className="mt-10">{p.blocks.map(([h,t])=>p.faq
   ?<details key={h} className="group border-t border-brass/40 py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-2xl">{h}<span aria-hidden className="text-brass transition-transform group-open:rotate-45">+</span></summary><p className="mt-3 leading-7">{t}</p></details>
   :<section key={h} className="border-t border-brass/40 py-6"><h2 className="font-display text-2xl text-brass">{h}</h2><p className="mt-2 leading-7">{t}</p></section>)}<div className="border-t border-brass/40"/></div>}
  {p.cta&&<Link href={p.cta[1]} className="btn mt-8">{p.cta[0]}</Link>}</main>;
}
