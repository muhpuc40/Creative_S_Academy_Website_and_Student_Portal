import Link from "next/link";
import { LegalContact, LegalDocument, type LegalSection } from "@/components/site/legal/LegalDocument";
import { routes, siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

/** /terms-of-service : the rules for students and visitors (affiliates and instructors have their own, on their sites). */

const DESCRIPTION = `The rules for using ${siteConfig.name} as a student: your account, enrolling, paying, and using the courses.`;

export const metadata = pageMetadata({ title: "Terms of Service", description: DESCRIPTION, path: routes.terms });

const { name, contact } = siteConfig;

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "Agreeing to these terms",
    body: (
      <>
        <p>
          These terms apply when you use the {name} website, create a student account or join a course. By creating an
          account or enrolling, you agree to them and to our <Link href={routes.privacy}>Privacy Policy</Link>. If you
          don&apos;t agree, please don&apos;t use the site.
        </p>
        <p>
          &ldquo;We&rdquo;, &ldquo;us&rdquo; and &ldquo;our&rdquo; mean {name}, {contact.address}. &ldquo;You&rdquo; means
          the student or visitor using the site.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <ul>
        <li>Give your real name, and an email and phone number that are yours. We send codes to them to verify you.</li>
        <li>An account is for one person. Don&apos;t share your password or let anyone else learn from your account.</li>
        <li>
          You can be signed in on <strong>two devices</strong> at a time. A new device needs a code sent to your email or
          phone, and you can sign other devices out from Settings.
        </li>
        <li>Keep your details up to date in Settings, and tell us at once if you think someone else used your account.</li>
        <li>You are responsible for what happens in your account.</li>
      </ul>
    ),
  },
  {
    id: "courses",
    title: "Courses, batches and enrolment",
    body: (
      <ul>
        <li>
          Courses run in batches, each with its own start date and schedule. Seats in a batch are limited and are held
          only for orders that are still waiting for payment or are paid.
        </li>
        <li>You are enrolled in a course when your first payment for it is confirmed.</li>
        <li>
          A course opens step by step: some parts unlock on their dates, after you finish earlier lessons, or after the
          next instalment is paid.
        </li>
        <li>
          We may change a class time, a live class link, an instructor or the course content when needed. We&apos;ll let
          you know about changes that affect your classes.
        </li>
      </ul>
    ),
  },
  {
    id: "payments",
    title: "Prices and payments",
    body: (
      <ul>
        <li>Prices are in Bangladeshi Taka (BDT) and are shown on each course before you order.</li>
        <li>
          You pay by mobile banking (bKash, Nagad, Rocket), bank transfer or at our office, into one of the accounts
          shown when you pay. Then send us the transaction ID (TrxID) so we can match your payment. Your payment counts
          once we have checked and confirmed it.
        </li>
        <li>
          An order must be paid within <strong>24 hours</strong>. After that it expires, and its seats and any voucher
          used on it are released.
        </li>
        <li>
          With an instalment plan, pay each instalment by its date. Parts of the course that a later instalment pays for
          stay locked until it is paid. A combo offer is always paid in full.
        </li>
        <li>A voucher is for your account only, works until it expires, and can&apos;t be exchanged for cash.</li>
        <li>For every confirmed payment we send you an invoice by email and SMS, and you can find it in your dashboard.</li>
      </ul>
    ),
  },
  {
    id: "refunds",
    title: "Cancellations and refunds",
    body: (
      <ul>
        <li>If we cancel a batch before it starts, we&apos;ll move you to another batch or refund what you paid for it.</li>
        <li>
          Otherwise, payments can&apos;t be refunded once the batch has started or you have opened its content.
        </li>
        <li>
          If you paid twice or paid the wrong amount by mistake, tell us within 7 days with your transaction ID. After
          checking, we&apos;ll refund the extra or count it towards your next payment.
        </li>
      </ul>
    ),
  },
  {
    id: "access",
    title: "Access to course content",
    body: (
      <ul>
        <li>
          Recorded videos and materials are available for the access period shown for your course. After it ends, they
          lock until you renew.
        </li>
        <li>You can watch videos online on the site. Downloading is not offered.</li>
        <li>Live classes take place at their scheduled times. Joining from your dashboard records your attendance.</li>
      </ul>
    ),
  },
  {
    id: "use",
    title: "Using the platform fairly",
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>Share, sell, record, copy, download or re-upload course videos, live classes or materials.</li>
          <li>Share your account, or use someone else&apos;s.</li>
          <li>Hand in work that isn&apos;t your own, or cheat in an exam.</li>
          <li>Upload anything harmful (such as viruses), illegal, or that belongs to someone else without permission.</li>
          <li>Harass or insult instructors, staff or other students.</li>
          <li>Try to get around payments, locks or the device limit, or disrupt the site.</li>
        </ul>
      </>
    ),
  },
  {
    id: "content",
    title: "Course materials and your work",
    body: (
      <>
        <p>
          All course videos, materials, the site&apos;s design and the {name} name and logo belong to us or our
          instructors. Enrolling gives you a personal right to use them for your own learning, not to share them.
        </p>
        <p>
          Your assignments and exam answers stay yours. You allow us to store them, and let your instructors and our
          staff review and mark them.
        </p>
      </>
    ),
  },
  {
    id: "certificates",
    title: "Certificates",
    body: (
      <p>
        When you complete a course as its requirements say, we issue a certificate in your name. Anyone can check it on
        our <a href={siteConfig.certificateSite}>certificate verification page</a>. We may withdraw a certificate if it was gained by cheating.
      </p>
    ),
  },
  {
    id: "messages",
    title: "Messages we send",
    body: (
      <p>
        We send you messages about your account, orders, payments, classes and results: by email, SMS, your dashboard
        notifications and, if you allow them, browser notifications. These are part of the service.
      </p>
    ),
  },
  {
    id: "suspension",
    title: "Suspending or closing an account",
    body: (
      <p>
        We may suspend or close an account that breaks these terms, for example by sharing course content or the
        account. Where we can, we&apos;ll tell you why first. You can ask us to close your account at any time.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    body: (
      <>
        <p>
          We work to keep the site running and the courses accurate, but we can&apos;t promise the site will never be
          interrupted. We can&apos;t guarantee a job, income or a particular result from a course.
        </p>
        <p>
          As far as the law allows, we are not responsible for indirect losses. Our total responsibility to you for a
          course is limited to the amount you paid for it.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms. The date at the top shows the latest version, and we&apos;ll tell you about important
        changes. If you keep using the site after a change, the new terms apply.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms follow the laws of Bangladesh. If a disagreement can&apos;t be settled by talking to us, the courts of
        Chattogram will decide it.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <LegalContact />
    ),
  },
];

export default function TermsPage() {
  return <LegalDocument title="Terms of Service" description={DESCRIPTION} path={routes.terms} updated="15 December 2026" sections={sections} />;
}
