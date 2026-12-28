import { motion } from 'framer-motion';
import { BarChart3, Code, Database, Brain, Globe, GitBranch, Award, Trophy, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

const skillCategories = [
  {
    title: "Programming Languages",
    icon: Code,
    skills: ["Python", "Java", "TypeScript", "JavaScript", "SQL", "PowerShell", "C", "R", "MATLAB"],
    color: "red"
  },
  {
    title: "Backend & APIs",
    icon: Globe,
    skills: ["Node.js", "Express.js", "FastAPI", "Django", "REST APIs", "GraphQL", "Microservices"],
    color: "orange"
  },
  {
    title: "Frontend",
    icon: Globe,
    skills: ["React", "React Native", "Streamlit", "Vite", "Expo", "HTML", "CSS", "Tailwind CSS", "Bootstrap"],
    color: "orange"
  },
  {
    title: "Data & Analytics",
    icon: BarChart3,
    skills: ["Power BI", "Power Query", "DAX", "Excel", "pandas", "NumPy", "SciPy", "Difference-in-Differences", "Clustering", "Data Pipelines", "Jupyter"],
    color: "blue"
  },
  {
    title: "Machine Learning & AI",
    icon: Brain,
    skills: ["scikit-learn", "XGBoost", "SHAP", "Prophet", "Latent Class Analysis", "PyTorch", "TensorFlow", "Hugging Face", "LangChain", "RAG", "AWS Bedrock", "GitHub Models"],
    color: "purple"
  },
  {
    title: "Databases & Cloud",
    icon: Database,
    skills: ["PostgreSQL", "MongoDB", "DynamoDB", "Redis", "AWS (Lambda, API Gateway, EC2, S3, SAM, IAM)", "Azure", "Firebase"],
    color: "blue"
  },
  {
    title: "DevOps & Systems",
    icon: GitBranch,
    skills: ["Docker", "Kubernetes", "KEDA", "Git", "GitHub Actions (CI/CD)", "Linux/Unix", "Agile/Scrum", "CloudWatch", "Windows Server", "Virtual Machines", "Vercel"],
    color: "green"
  }
];

const awards = [
  {
    title: "Global Wildcat Scholarship",
    description: "Merit-based scholarship",
    icon: Trophy,
    color: "yellow"
  },
  {
    title: "Dean's List (3x)",
    description: "Three consecutive semesters",
    icon: Star,
    color: "blue"
  },
  {
    title: "Academic Distinction",
    description: "Awarded for a full academic year",
    icon: Award,
    color: "purple"
  },
  {
    title: "Honorable Mention",
    description: "University of Arizona academic honor",
    icon: Award,
    color: "green"
  },
  {
    title: "Dean's List with Distinction",
    description: "University of Arizona academic honor",
    icon: Trophy,
    color: "red"
  }
];

export function SkillsPage() {
  return (
    <div className="min-h-screen pt-16">
      {/* Hero Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-950/30 via-background to-red-900/20"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-foreground via-red-400 to-red-600 bg-clip-text text-transparent">
                Technical Skills
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Languages, frameworks and tools I have used in jobs, research, coursework and projects.
            </p>
          </motion.div>

          {/* Skills Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {skillCategories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <motion.div
                  key={category.title}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="group"
                >
                  <Card className="h-full glass-card border-red-500/20 hover-lift">
                    <CardHeader className="text-center space-y-4">
                      <div className="inline-flex p-3 rounded-full bg-gradient-to-r from-red-600 to-red-500 text-white mx-auto group-hover:scale-110 transition-transform duration-300">
                        <IconComponent className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl text-foreground">
                        {category.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {category.skills.map((skill, skillIndex) => (
                          <motion.div
                            key={skill}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, delay: (index * 0.1) + (skillIndex * 0.05) }}
                          >
                            <Badge
                              variant="secondary"
                              className="text-xs bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20 transition-colors duration-200"
                            >
                              {skill}
                            </Badge>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Awards & Recognition Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.0 }}
            className="mt-16"
          >
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold mb-4">
                <span className="bg-gradient-to-r from-foreground via-red-400 to-red-600 bg-clip-text text-transparent">
                  Academic Honors
                </span>
              </h3>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Received during my undergraduate degree at the University of Arizona
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {awards.map((award, index) => {
                const IconComponent = award.icon;
                return (
                  <motion.div
                    key={award.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 1.2 + index * 0.1 }}
                    className="group"
                  >
                    <Card className="h-full glass-card border-red-500/20 hover-lift">
                      <CardContent className="p-6 text-center space-y-4">
                        <div className={`inline-flex p-3 rounded-full bg-gradient-to-r from-${award.color}-600 to-${award.color}-500 text-white mx-auto group-hover:scale-110 transition-transform duration-300`}>
                          <IconComponent className="h-6 w-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg text-foreground mb-2 group-hover:text-red-400 transition-colors">
                            {award.title}
                          </h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {award.description}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}