import { useEffect, useRef } from 'react';

const PHONE = '9180592241020';

export default function Contact() {
  const headingRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) el.classList.add('visible'); },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = formRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) el.classList.add('visible'); },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const text = encodeURIComponent(
      `Hi Deepanshu, I'm ${name} (${email}).\n\n${message}`
    );
    window.open(`https://wa.me/${PHONE}?text=${text}`, '_blank');
  }

  return (
    <section id="contact" className="py-20 md:py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div ref={headingRef} className="reveal mb-12 text-center">
          <p className="font-mono text-green-400 text-sm tracking-widest uppercase mb-3 font-semibold">Contact</p>
          <h2 className="font-display text-warm-50 text-3xl sm:text-4xl font-bold mb-4">Start a Project</h2>
          <p className="text-slate-200 max-w-lg mx-auto font-semibold">
            Tell me what you&apos;re building. I&apos;ll reply within 24 hours with a rough timeline and budget range.
          </p>
        </div>

        <form
          ref={formRef}
          className="reveal space-y-6"
          onSubmit={handleSubmit}
        >
          <div>
            <label htmlFor="name" className="font-mono text-xs text-green-400 uppercase tracking-wider block mb-2 font-bold">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="w-full bg-blueprint-900 border border-green-600/40 rounded-lg px-4 py-3 text-warm-50 font-body text-sm placeholder-slate-500 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400/30 transition-colors"
              placeholder="Your name"
            />
          </div>

          <div>
            <label htmlFor="email" className="font-mono text-xs text-green-400 uppercase tracking-wider block mb-2 font-bold">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full bg-blueprint-900 border border-green-600/40 rounded-lg px-4 py-3 text-warm-50 font-body text-sm placeholder-slate-500 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400/30 transition-colors"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="message" className="font-mono text-xs text-green-400 uppercase tracking-wider block mb-2 font-bold">
              Project Description
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              required
              className="w-full bg-blueprint-900 border border-green-600/40 rounded-lg px-4 py-3 text-warm-50 font-body text-sm placeholder-slate-500 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400/30 transition-colors resize-y"
              placeholder="What are you building? Timeline? Budget range?"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto bg-green-500 text-white font-semibold font-display px-8 py-3 rounded-lg hover:bg-green-400 transition-colors text-base focus-visible:outline-2 focus-visible:outline-green-500 focus-visible:outline-offset-2 cursor-pointer"
          >
            Send via WhatsApp →
          </button>
        </form>


      </div>
    </section>
  );
}
