import { Button } from "@/components/ui/ActionButton";
import { IdCard } from "@/components/ui/IdCard";

const steps = [
  {
    n: "01",
    title: "Pick the fields",
    text: "Tick what appears on the card. The Excel file you download has only those columns.",
  },
  {
    n: "02",
    title: "Upload sheet and photos",
    text: "Photos are matched by roll number: 01.jpg goes to roll 1. Unmatched ones are listed for you to fix.",
  },
  {
    n: "03",
    title: "Download the PDF",
    text: "Cards are laid out on A4 with crop marks, ready for your printer. Reuse the same design for the next section.",
  },
];

const faqs = [
  {
    q: "Which fields can I show?",
    a: "Name, roll, class, section, address, blood group, parent name, contact and photo. Offices can rename section to department.",
  },
  {
    q: "Does it work with Nepali names?",
    a: "Yes. Devanagari text is supported on the card and in the PDF.",
  },
  {
    q: "Where is my data stored?",
    a: "On your own computer, inside your browser. Export a project file to back it up or move it to another computer.",
  },
];

export default function Home() {
  return (
    <main id="content" tabIndex={-1} className="text-ink">
      {/* Hero */}
      <section className="mx-auto grid max-w-[1120px] items-center gap-16 px-8 pb-24 pt-14 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <h1 className="text-[44px] font-extrabold leading-[1.05] tracking-tight md:text-[54px]">
            ID cards for one class section, straight from{" "}
            <span className="bg-brand px-1.5">Excel</span>
          </h1>
          <p className="max-w-[500px] text-lg leading-relaxed text-muted-foreground">
            Choose the fields to print, fill in the Excel file RollCard generates, add a ZIP of
            photos named by roll number, and download a print-ready PDF for Class 5-A, then 5-B,
            and so on.
          </p>
          <div className="flex flex-wrap items-center gap-6">
          <Button href="/dashboard">Create your first card</Button>
            <a href="#how" className="text-[15px] font-semibold">
              See how it works
            </a>
          </div>
          <p className="text-sm text-muted-foreground">
            Runs in your browser. Student photos and records are not uploaded.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-5 rounded-[20px] bg-subtle px-6 py-12">
          <IdCard variant="dark" name="Sita Rai" roll="01" blood="O+" className="swing-a" />
          <IdCard
            variant="yellow"
            name="Ram Sharma"
            roll="02"
            blood="B+"
            className="swing-b mt-8"
          />
        </div>
      </section>

      {/* Steps */}
      <section id="how" className="mx-auto max-w-[1120px] px-8 pb-24">
        <div className="grid gap-12 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="border-t-2 border-ink pt-5">
              <div className="mb-2.5 font-mono text-sm font-semibold">{s.n}</div>
              <h3 className="mb-2 text-xl font-semibold">{s.title}</h3>
              <p className="leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Questions */}
      <section id="faq" className="mx-auto max-w-[760px] px-8 pb-24">
        <h2 className="mb-6 text-[28px] font-bold tracking-tight">Common questions</h2>
        <div className="border-b border-line">
          {faqs.map((f) => (
            <details key={f.q} className="border-t border-line">
              <summary className="cursor-pointer py-5 text-[17px] font-semibold">{f.q}</summary>
              <p className="max-w-[640px] pb-5 leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-[1120px] border-t border-line px-8 py-6 text-sm text-muted-foreground">
        © RollCard
      </footer>
    </main>
  );
}
