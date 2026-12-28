import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, Github, Linkedin, Sparkles, ExternalLink, Code2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { ScrollAnimation, StaggerAnimation } from '../components/ScrollAnimation';
import { availability, certificates, links } from '../data/profile';
import { featuredProjects } from '../data/projects';
import { assetPath } from '../utils/assetPath';

export function HomePage() {
  const [imageError, setImageError] = useState(false);

  const current = [
    {
      title: 'Graduate student',
      text: 'M.S. in Management Information Systems, Business Intelligence & Analytics, at the Eller College of Management. Graduating December 2027.',
      to: '/resume',
      link: 'See my resume',
    },
    {
      title: 'Valley Fever research',
      text: 'As a graduate research assistant, I turn de-identified clinical notes into data that can be used to compare Valley Fever with pneumonia.',
      to: '/experience',
      link: 'See my experience',
    },
    {
      title: 'Eller Academic & Research Technologies',
      text: 'As a graduate research assistant, I help run the servers and virtual machines behind instructional computing at Eller.',
      to: '/experience',
      link: 'See my experience',
    },
  ];

  return (
    <div className="min-h-screen pt-16 relative">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Enhanced background effects */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-red-600/30 to-red-500/20 rounded-full blur-3xl pulse-glow"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-red-500/20 to-red-400/30 rounded-full blur-3xl pulse-glow" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-red-600/10 to-red-500/15 rounded-full blur-3xl pulse-glow" style={{ animationDelay: '4s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-8"
            >
              {/* Greeting with animation */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="flex items-center space-x-2 text-red-400"
              >
                <Sparkles className="h-5 w-5" />
                <span className="text-lg font-medium">Hello, I'm</span>
              </motion.div>

              <div className="space-y-6">
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="text-4xl sm:text-5xl lg:text-7xl font-bold leading-tight"
                >
                  <span className="bg-gradient-to-r from-foreground via-red-400 to-red-600 bg-clip-text text-transparent">
                    Apurbo Barua
                  </span>
                </motion.h1>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                  className="space-y-2"
                >
                  <p className="text-xl sm:text-2xl text-red-400 font-semibold">
                    Software Engineer and Graduate Researcher
                  </p>
                  <p className="text-lg text-muted-foreground">
                    M.S. MIS student and B.S. Computer Science graduate, University of Arizona
                  </p>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.7 }}
                className="space-y-6"
              >
                <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                  I build web applications and data pipelines, and I research Valley Fever using clinical notes.
                  I have a computer science degree and am now studying business intelligence and analytics.
                </p>
                
                <Card className="glass-card border-red-500/20 max-w-2xl">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <div className="w-3 h-3 mt-2 flex-shrink-0 bg-green-400 rounded-full pulse-glow"></div>
                      <div>
                        <p className="text-lg font-semibold leading-7">{availability.headline}</p>
                        <p className="leading-6">{availability.detail}</p>
                      </div>
                    </div>
                    <div className="mt-5 pt-5 border-t border-red-500/20">
                      <p className="text-sm font-medium mb-3">Roles I'm seeking</p>
                      <div className="flex flex-wrap gap-2">
                        {availability.roles.map((role) => (
                          <span
                            key={role}
                            className="px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-full text-sm font-medium"
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Action buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.9 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Link to="/portfolio">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white px-8 py-4 rounded-full btn-modern hover-lift group"
                  >
                    View My Work
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
                  </Button>
                </Link>
                
                <Link to="/contact">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-red-500 text-red-400 hover:bg-red-500/10 px-8 py-4 rounded-full btn-modern hover-lift group"
                  >
                    Get In Touch
                    <Mail className="ml-2 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                  </Button>
                </Link>
              </motion.div>

              {/* Social links */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.1 }}
                className="flex space-x-6 pt-4"
              >
                {[
                  { Icon: Linkedin, href: links.linkedin, label: 'LinkedIn' },
                  { Icon: Github, href: links.github, label: 'GitHub' },
                  { Icon: Mail, href: `mailto:${links.email}`, label: 'Email' }
                ].map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="w-12 h-12 flex items-center justify-center glass border border-red-500/20 rounded-full text-muted-foreground hover:text-red-400 hover:border-red-500/40 transition-all duration-300 hover-lift group"
                    aria-label={label}
                  >
                    <Icon className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                  </a>
                ))}
              </motion.div>
            </motion.div>

            {/* Profile Image with enhanced styling */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex justify-center lg:justify-end"
            >
              <div className="relative">
                {/* Animated rings */}
                <div className="absolute inset-0 w-80 h-80 border border-red-500/20 rounded-full animate-spin" style={{ animationDuration: '20s' }}></div>
                <div className="absolute inset-4 w-72 h-72 border border-red-400/10 rounded-full animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }}></div>
                
                {/* Main image container */}
                <div className="relative w-80 h-80 rounded-full overflow-hidden glass-card border-2 border-red-500/30 p-2 hover-lift">
                  <div className="w-full h-full rounded-full overflow-hidden bg-gradient-to-br from-red-500/10 to-red-600/20">
                    {!imageError ? (
                      <ImageWithFallback
                        src={assetPath('apurbo.jpeg')}
                        alt="Apurbo Barua"
                        className="w-full h-full object-cover object-center scale-110 hover:scale-115 transition-transform duration-500"
                        onError={() => setImageError(true)}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-red-500/20 to-red-600/30 flex items-center justify-center">
                        <span className="text-6xl font-bold text-red-400">AB</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2 }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <div className="flex flex-col items-center space-y-2">
            <span className="text-sm text-muted-foreground">Discover more</span>
            <div className="w-6 h-10 border-2 border-red-500/30 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-red-500 rounded-full mt-2 animate-bounce"></div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* What I'm doing now */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollAnimation direction="up" duration={0.8}>
            <h2 className="text-3xl lg:text-4xl font-bold mb-12 text-center">
              <span className="bg-gradient-to-r from-foreground via-red-400 to-red-600 bg-clip-text text-transparent">
                What I'm Doing Now
              </span>
            </h2>
            <StaggerAnimation staggerDelay={0.1} className="grid md:grid-cols-3 gap-8">
              {current.map((item) => (
                <Card key={item.title} className="glass-card border-red-500/20 hover-lift h-full">
                  <CardContent className="p-6 flex flex-col h-full">
                    <h3 className="text-xl font-bold text-foreground mb-3">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed mb-4">{item.text}</p>
                    <Link to={item.to} className="mt-auto text-red-400 hover:text-red-300 font-medium inline-flex items-center">
                      {item.link}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </StaggerAnimation>
          </ScrollAnimation>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-red-950/10 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <ScrollAnimation direction="up" duration={0.8}>
            <div className="text-center mb-16">
              <div className="flex items-center justify-center space-x-2 text-red-400 mb-4">
                <Code2 className="h-6 w-6" />
                <span className="text-lg font-medium">Featured Work</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                <span className="bg-gradient-to-r from-foreground via-red-400 to-red-600 bg-clip-text text-transparent">
                  Featured Projects
                </span>
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Data analysis, client work and full-stack applications
              </p>
            </div>
          </ScrollAnimation>

          <ScrollAnimation direction="up" duration={0.8} delay={0.2}>
            <StaggerAnimation staggerDelay={0.15} className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
              {featuredProjects.map((project) => (
                <Card key={project.id} className="overflow-hidden glass-card border-red-500/20 hover-lift group h-full">
                  <div className="aspect-video relative overflow-hidden">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="border-red-500/50 text-red-400">{project.category}</Badge>
                      <Code2 className="h-5 w-5 text-red-400" />
                    </div>
                    <CardTitle className="text-xl text-white group-hover:text-red-400 transition-colors duration-300">
                      {project.title}
                    </CardTitle>
                    <CardDescription className="text-white leading-relaxed">
                      {project.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {project.tech.map((tech) => (
                        <Badge key={tech} variant="secondary" className="bg-red-500/10 text-white border-red-500/30 text-xs">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                    {(project.githubUrl || project.liveUrl) && (
                      <div className="flex gap-6 mt-4">
                        {project.githubUrl && (
                          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="text-red-400 hover:text-red-300 text-sm font-medium inline-flex items-center">
                            <Github className="h-4 w-4 mr-2" />
                            GitHub
                          </a>
                        )}
                        {project.liveUrl && (
                          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-red-400 hover:text-red-300 text-sm font-medium inline-flex items-center">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Visit website
                          </a>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </StaggerAnimation>
          </ScrollAnimation>

          {/* See More Projects CTA */}
          <ScrollAnimation direction="up" duration={0.6} delay={0.4}>
            <div className="text-center">
              <Link to="/portfolio">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white px-10 py-4 rounded-full btn-modern hover-lift group"
                >
                  See More Projects
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
            </div>
          </ScrollAnimation>
        </div>
      </section>

      {/* Certificates Section */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollAnimation direction="up" duration={0.8}>
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                <span className="bg-gradient-to-r from-foreground via-red-400 to-red-600 bg-clip-text text-transparent">
                  Professional Certificates
                </span>
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Courses and specializations completed on Coursera
              </p>
            </div>
          </ScrollAnimation>

          <ScrollAnimation direction="up" duration={0.8} delay={0.2}>
            <StaggerAnimation staggerDelay={0.15} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {certificates.map((cert, index) => (
                <Card key={index} className="glass-card border-red-500/20 hover-lift group h-full">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex items-start space-x-4 mb-4">
                      <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-white rounded-lg p-2">
                        <span className="text-xs font-bold text-gray-800">
                          {cert.issuer === 'IBM' ? 'IBM' : 'AWS'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg text-foreground mb-1 group-hover:text-red-400 transition-colors">
                          {cert.title}
                        </h3>
                        <p className="text-red-400 font-medium mb-1">
                          {cert.issuer}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {cert.kind}, {cert.date}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="text-xs text-muted-foreground">
                        Credential ID: <span className="font-mono text-red-400">{cert.credentialId}</span>
                      </div>
                    </div>

                    <div className="mt-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-red-500/20 text-red-400 hover:bg-red-500/10 hover:border-red-500/40 group"
                        onClick={() => window.open(cert.link, '_blank')}
                      >
                        <span>Verify on Coursera</span>
                        <ExternalLink className="ml-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </StaggerAnimation>
          </ScrollAnimation>
        </div>
      </section>
    </div>
  );
}