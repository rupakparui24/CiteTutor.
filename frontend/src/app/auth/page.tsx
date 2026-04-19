import { AuthForm } from "@/components/auth-form";

export default function AuthPage() {
  return (
    <main className="min-h-screen bg-grain p-4">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[36px] border border-border bg-card/80 p-8 shadow-panel md:p-12">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Resume-ready full stack project</p>
          <h1 className="mt-4 max-w-2xl text-5xl font-semibold tracking-tight text-foreground">
            A local-first tutor that answers from your documents.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
            Upload notes, build a FAISS index on CPU, and use Gemini’s free tier for grounded explanations,
            summaries, quizzes, and flashcards.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ["FastAPI + SQLite", "Single-service backend tuned for weak hardware."],
              ["FAISS CPU", "Cheap local retrieval with minimal operational overhead."],
              ["Next.js UI", "Polished frontend for demos, GitHub, and interviews."],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-3xl bg-stone-50 p-5">
                <p className="font-semibold text-foreground">{title}</p>
                <p className="mt-2 text-sm text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </section>
        <div className="flex justify-center">
          <AuthForm />
        </div>
      </div>
    </main>
  );
}
