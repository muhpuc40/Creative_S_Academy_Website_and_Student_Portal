import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AwardIcon, ChatIcon, PlayIcon, UsersIcon, VideoIcon, WalletIcon } from "@/components/ui/Icons";

// Edit the text here.
const FEATURES = [
  { icon: VideoIcon, title: "Live classes", text: "Learn with your mentor in scheduled live sessions and ask questions in real time." },
  { icon: PlayIcon, title: "Recorded lessons", text: "Missed a class? Every lesson stays in your dashboard so you can watch it again." },
  { icon: UsersIcon, title: "Batch learning", text: "Study with a batch of learners who start, practice and finish together." },
  { icon: WalletIcon, title: "Easy installments", text: "Pay in full or in installments with mobile banking or bank transfer." },
  { icon: AwardIcon, title: "Certificate", text: "Finish the course and get a certificate anyone can verify online." },
  { icon: ChatIcon, title: "Support", text: "Stuck somewhere? Reach our support team on WhatsApp." },
];

export function WhyChooseUs() {
  return (
    <section id="why-us" className="bg-soft py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Why Creative S Academy" title="Everything you need to learn and grow" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-line bg-white p-6 transition hover:shadow-lg hover:shadow-brand/10">
              <div className="bg-brand-gradient grid size-12 place-items-center rounded-xl text-white">
                <Icon className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
