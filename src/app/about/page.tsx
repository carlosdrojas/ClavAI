export default function AboutPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold">About ClavAI</h1>

      <section className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
        <h2 className="mb-2 font-semibold text-emerald-600 dark:text-emerald-400">
          Privacy First
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          All face detection and metric computation runs entirely on your device using
          your browser. <strong>No images, video, or data are ever sent to a server.</strong>{' '}
          Snapshots are stored locally in your browser and can be deleted at any time.
        </p>
      </section>

      <section className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
        <h2 className="mb-2 font-semibold">Metric Explanations</h2>
        <dl className="flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-300">
          <div>
            <dt className="font-medium text-slate-800 dark:text-slate-100">Facial Thirds</dt>
            <dd>
              The face is divided into three vertical sections: upper (hairline to brow), middle
              (brow to subnasale), and lower (subnasale to chin). Balanced thirds are approximately
              33% each.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-800 dark:text-slate-100">FWHR (Facial Width-to-Height Ratio)</dt>
            <dd>
              Bizygomatic width divided by upper face height (eyes to upper lip). Research-referenced
              ideal range is approximately 1.8–2.0.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-800 dark:text-slate-100">Canthal Tilt</dt>
            <dd>
              The angle formed by a line from the inner to outer corner of each eye, relative to
              horizontal. A positive tilt (outer corner higher) is generally considered favorable.
              Measured per eye in degrees.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-800 dark:text-slate-100">Eye Aspect Ratio</dt>
            <dd>
              Eye width divided by eye height, averaged across both eyes. A ratio of 3.0–3.5
              is considered well-proportioned.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-800 dark:text-slate-100">Eye Spacing Ratio</dt>
            <dd>
              The distance between inner eye corners divided by average eye width. An ideal
              ratio is approximately 1.0, meaning the gap equals one eye width.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-800 dark:text-slate-100">Bigonial-Bizygomatic Ratio</dt>
            <dd>
              Jaw width (gonion to gonion) divided by cheekbone width. This measures jaw definition
              relative to the cheekbones. Ideal range is 0.75–0.85.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-800 dark:text-slate-100">Facial Symmetry</dt>
            <dd>
              Average deviation of mirrored landmark pairs from the facial midline. Lower values
              indicate higher symmetry.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-800 dark:text-slate-100">Lip Ratio</dt>
            <dd>
              Lower lip height divided by upper lip height. An ideal ratio is approximately
              1.4–1.6, indicating proportional lip fullness.
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
        <h2 className="mb-2 font-semibold">Disclaimers</h2>
        <ul className="flex flex-col gap-2 text-sm text-slate-500 dark:text-slate-400">
          <li>
            ClavAI is <strong>not a medical device</strong> and is not intended for
            medical diagnosis, treatment, or clinical assessment.
          </li>
          <li>
            Metrics are based on <strong>anthropometric ratios</strong> from published research.
            They describe geometric proportions only and are not an overall attractiveness score.
          </li>
          <li>
            Ideal ranges are approximate population-level references and{' '}
            <strong>vary by ethnicity, age, and sex</strong>. Individual variation is normal
            and expected.
          </li>
          <li>
            Face landmark detection accuracy depends on lighting, camera quality, head pose,
            and distance. Results from a 2D frontal image are inherently approximate.
          </li>
          <li>
            This is an educational and analytical tool. It does not provide medical,
            surgical, or cosmetic recommendations.
          </li>
        </ul>
      </section>
    </div>
  );
}
