import Image from 'next/image'
import { Reveal } from '@/components/motion/reveal'
import { Parallax } from '@/components/motion/parallax'

const STEPS = [
  { t: 'Choose', d: 'Pick your piece, your size and your colour. No account, no sign-up.' },
  { t: 'Order', d: 'Leave your name, city and address. It takes about a minute.' },
  { t: 'Confirm', d: 'Send the confirmation on WhatsApp. We reply with delivery timing and the final cost.' },
]

/**
 * How buying works here, told as three steps. This is the brand's real
 * difference (no checkout, a conversation), so it gets a full section.
 */
export function HowToOrder({ index, imageSrc }: { index: string; imageSrc: string }) {
  return (
    <section className="bg-[color:var(--color-ink)] text-[color:var(--color-paper)]">
      <div className="shell grid gap-12 py-24 md:grid-cols-12 md:gap-10 md:py-36">
        <Reveal className="md:col-span-5">
          <p className="type-label text-white/45">{index}</p>
          <h2 className="type-shout mt-6">
            No account.
            <br />
            No checkout.
            <br />
            <span className="text-[color:var(--color-rose)]">Just a message.</span>
          </h2>
          <p className="mt-8 max-w-[38ch] text-white/65">
            Ordering works the way you already talk to the shops you love: directly, on WhatsApp, with a person on the other side.
          </p>
        </Reveal>

        <div className="md:col-span-7 md:col-start-6 grid gap-6 md:grid-cols-2">
          <Parallax distance={30} className="frame relative hidden aspect-[3/4] md:block">
            <Image src={imageSrc} alt="" fill sizes="28vw" className="object-cover" />
          </Parallax>
          <ol className="flex flex-col justify-end">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.t} delay={i * 0.1} className="border-t border-white/15 py-6">
                <div className="flex items-baseline gap-5">
                  <span className="type-label text-[color:var(--color-accent-soft)]">0{i + 1}</span>
                  <div>
                    <p className="type-shout-s">{s.t}</p>
                    <p className="mt-2 text-white/65">{s.d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
