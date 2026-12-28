import { motion } from 'framer-motion';
import { Github } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { projectImages } from '../utils/projectImages';

const completed = [
  {
    title: 'Preparing the notes',
    text: 'Clinical notes are long free text. I built a Python pipeline that cleans them and splits them into sentences, so each statement can be read on its own.',
  },
  {
    title: 'Finding symptoms',
    text: 'The pipeline tags the symptoms mentioned in each record. It handles negation, so a note that says "denies fever" is not counted as a patient with a fever.',
  },
  {
    title: 'Finding social factors',
    text: 'I also extracted social determinants of health from the notes. These are the living conditions, such as housing or insurance, that affect a person\'s health.',
  },
  {
    title: 'Testing for patient groups',
    text: 'I implemented latent class analysis from scratch and tested six clustering methods. Each was compared against bootstrap samples and matched random data, to check whether a group was real or would have appeared by chance.',
  },
];

const ongoing = [
  {
    title: 'Symptom timing',
    text: 'Comparing when symptoms appear in the records of Valley Fever and pneumonia patients, and not only whether they appear.',
  },
  {
    title: 'Classification with language models',
    text: 'Building models that separate Valley Fever from pneumonia using clinical notes, including ModernBERT.',
  },
];

function StepList({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <Card key={item.title} className="glass-card border-red-500/20">
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
            <p className="text-white leading-relaxed">{item.text}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ResearchPage() {
  return (
    <div className="min-h-screen pt-16">
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-950/30 via-background to-red-900/20"></div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-foreground via-red-400 to-red-600 bg-clip-text text-transparent">
                Valley Fever Research
              </span>
            </h1>
            <p className="text-xl text-white max-w-3xl mx-auto leading-relaxed">
              Valley Fever is a fungal lung infection that is easily mistaken for ordinary pneumonia.
              I work on finding the difference in what doctors write.
            </p>
            <p className="text-muted-foreground mt-6">
              Graduate Research Assistant, Management Information Systems, University of Arizona.
              August 2026 to present.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-white">Work so far</h2>
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Completed</Badge>
            </div>
            <StepList items={completed} />
          </div>

          <div>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-white">What I'm working on</h2>
              <Badge variant="outline" className="border-red-500/50 text-red-400">In progress</Badge>
            </div>
            <StepList items={ongoing} />
          </div>

          <Card className="glass-card border-red-500/20">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-white mb-2">About the data</h2>
              <p className="text-white leading-relaxed">
                The study uses de-identified clinical notes, and no patient data appears on this site.
                The work is still under way.
              </p>
            </CardContent>
          </Card>

          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Public demo with synthetic patients</h2>
            <p className="text-white leading-relaxed mb-6">
              This separate project groups 1,200 made-up patients by symptoms and social factors, such as housing
              cost and insurance. Where patients live and how common each social factor is come from published
              Arizona statistics. The link between those factors and illness is my own assumption, so the groups
              show that the method works and say nothing about real patients.
            </p>
            <img
              src={projectImages.valleyFeverDemo}
              alt="Two scatter plots of synthetic Valley Fever patients, colored by the three groups that K-means found"
              className="w-full rounded-lg bg-white p-2"
            />
            <a
              href="https://github.com/ApurboBarua17/valley-fever-patient-grouping"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center text-red-400 hover:text-red-300 font-medium"
            >
              <Github className="h-4 w-4 mr-2" />
              Code on GitHub
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
