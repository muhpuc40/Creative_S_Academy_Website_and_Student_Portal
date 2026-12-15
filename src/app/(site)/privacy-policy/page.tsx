import Link from "next/link";
import { LegalContact, LegalDocument, type LegalSection } from "@/components/site/legal/LegalDocument";
import { routes, siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

/** /privacy-policy : what we collect from students and visitors, why, and who sees it. */

const DESCRIPTION = `What ${siteConfig.name} collects when you visit the site or learn with us, why, and who can see it.`;

export const metadata = pageMetadata({ title: "Privacy Policy", description: DESCRIPTION, path: routes.privacy });

const { name, contact } = siteConfig;

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About this policy",
    body: (
      <p>
        This policy explains how {name} ({contact.address}) handles your information when you visit our website, create
        a student account and learn with us. It works together with our{" "}
        <Link href={routes.terms}>Terms of Service</Link>.
      </p>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <ul>
        <li>
          <strong>Account details:</strong> your name, email, phone number, profile photo (if you add one) and password.
          The password is stored scrambled, so nobody, including us, can read it.
        </li>
        <li>
          <strong>Sign-in and device details:</strong> the devices you sign in from (browser and system), sign-in times,
          IP address and the rough location that comes with it, and the codes sent to verify you.
        </li>
        <li>
          <strong>Orders and payments:</strong> the courses you order, batches, amounts, vouchers, the transaction ID,
          sender number or account and the account you paid into, and your invoices. We never ask for your bKash PIN or
          card details.
        </li>
        <li>
          <strong>Learning activity:</strong> your progress, where you stopped in a video, live class attendance,
          assignment and exam files you upload, and your marks and feedback.
        </li>
        <li>
          <strong>Messages:</strong> your notifications and, if you allow browser notifications, the details your browser
          needs to deliver them.
        </li>
        <li>
          <strong>Referrals:</strong> if you arrived through an affiliate&apos;s link, which affiliate it was.
        </li>
        <li>
          <strong>Contact:</strong> what you tell us when you call, email or message us.
        </li>
      </ul>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and storage in your browser",
    body: (
      <>
        <p>We keep a few small items in your browser:</p>
        <ul>
          <li>
            <strong>Sign-in:</strong> keeps you signed in, and recognises this device so you aren&apos;t asked for a
            code every time. It can&apos;t be read by the page&apos;s scripts.
          </li>
          <li>
            <strong>Password reset:</strong> lasts only while you reset your password.
          </li>
          <li>
            <strong>Cart:</strong> the courses you are about to enrol in.
          </li>
          <li>
            <strong>Referral:</strong> set when you open an affiliate&apos;s link, for up to 30 days, so the affiliate is
            credited if you sign up.
          </li>
          <li>
            <strong>Preferences:</strong> your light or dark theme, and the messages and offers you have closed.
          </li>
          <li>
            <strong>Meta Pixel:</strong> when we run ads, Meta (Facebook) receives the pages you view and actions such
            as opening a course or starting an enrolment, so we can measure our ads. Meta handles this under its own
            privacy policy. You can limit it in your Facebook ad settings or by blocking third-party cookies.
          </li>
        </ul>
        <p>Without the sign-in cookie you can&apos;t use your dashboard. You can clear the others at any time.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use your information",
    body: (
      <ul>
        <li>To run your account, sign you in and keep it secure (codes for new devices, the two-device limit).</li>
        <li>To take orders, check payments, open your courses and send invoices.</li>
        <li>To run classes and record attendance, and to mark your work and issue certificates.</li>
        <li>To send messages about your account, orders, classes and results.</li>
        <li>To answer your questions and improve our courses and the site.</li>
        <li>To prevent fraud and misuse, and to follow the law.</li>
      </ul>
    ),
  },
  {
    id: "share",
    title: "Who can see it",
    body: (
      <>
        <p>We don&apos;t sell your information. It is seen only by:</p>
        <ul>
          <li>
            <strong>Our staff</strong>, to support you, check payments and run courses.
          </li>
          <li>
            <strong>Your instructors</strong>: your name, progress, attendance and the work you hand in for their batch.
          </li>
          <li>
            <strong>The affiliate whose link you used</strong>: your shortened name (such as &ldquo;Rahim H.&rdquo;) and
            email, and whether you signed up or enrolled. Never your phone number or payment details.
          </li>
          <li>
            <strong>Service providers</strong> who help us run the site: hosting, email and SMS delivery, and browser
            notification services. They may use your information only for that work.
          </li>
          <li>
            <strong>Authorities</strong>, when the law requires it.
          </li>
        </ul>
        <p>
          When you pay through bKash, Nagad, Rocket or a bank, that provider handles the payment under its own policy.
        </p>
      </>
    ),
  },
  {
    id: "public",
    title: "What is public",
    body: (
      <ul>
        <li>
          <strong>Certificates:</strong> anyone with the certificate link or number can see your name, the course and
          the date on our certificate verification page.
        </li>
        <li>
          <strong>Invoices:</strong> anyone with an invoice&apos;s link can open it, so share it with care. Your phone
          number and email are partly hidden on it.
        </li>
      </ul>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <p>
        We keep your account information while your account is open. Orders, payments and invoices are kept as long as
        the law requires for financial records, even after an account is closed. Codes, password-reset details and old
        uploaded files that were never handed in are deleted after a short time.
      </p>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <p>
        Passwords are stored scrambled. Your sign-in cookie can&apos;t be read by the page&apos;s scripts. Course videos
        and your uploaded files are kept in private storage and opened only through short-lived links. New devices need a
        verification code. No system is perfectly safe, so please keep your password private.
      </p>
    ),
  },
  {
    id: "choices",
    title: "Your choices and rights",
    body: (
      <ul>
        <li>See and update your profile, change your password and sign other devices out in Settings.</li>
        <li>Turn browser notifications off at any time in your browser.</li>
        <li>Ask us for a copy of your information, to correct it, or to close your account and delete what we don&apos;t have to keep.</li>
      </ul>
    ),
  },
  {
    id: "children",
    title: "Younger students",
    body: (
      <p>
        If you are under 18, please use the site with the permission of a parent or guardian, and let them read this
        policy with you.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy. The date at the top shows the latest version, and we&apos;ll tell you about important
        changes.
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

export default function PrivacyPage() {
  return <LegalDocument title="Privacy Policy" description={DESCRIPTION} path={routes.privacy} updated="15 December 2026" sections={sections} />;
}
