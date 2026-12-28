import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, Code2, Filter } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { categories, featuredProjects, projects } from '../data/projects';

export function PortfolioPage() {
	const [selectedCategory, setSelectedCategory] = useState('All');

	const filteredProjects = projects.filter((project) => {
		return selectedCategory === 'All' || project.category === selectedCategory;
	});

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
								Projects
							</span>
						</h1>
						<p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
							Data analysis, client work, applied machine learning and full-stack
							applications. The first four are described in more detail.
						</p>
					</motion.div>

					{/* Filter Controls */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.6, delay: 0.2 }}
						className="mb-12"
					>
						<div className="flex justify-center">
							<div className="flex items-center space-x-2">
								<Filter className="h-4 w-4 text-muted-foreground" />
								<div className="flex flex-wrap gap-2 justify-center">
									{categories.map((category) => (
										<Button
											key={category}
											size="sm"
											variant={
												selectedCategory === category ? 'default' : 'outline'
											}
											onClick={() => setSelectedCategory(category)}
											className={
												selectedCategory === category
													? 'bg-red-600 hover:bg-red-700 text-white'
													: 'border-red-500/30 text-muted-foreground hover:text-red-400 hover:bg-red-500/10'
											}
										>
											{category}
										</Button>
									))}
								</div>
							</div>
						</div>
					</motion.div>
				</div>
			</section>

			{/* Featured Projects */}
			{selectedCategory === 'All' && (
				<section className="py-16">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<motion.h2
							initial={{ opacity: 0, x: -20 }}
							whileInView={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.6 }}
							viewport={{ once: true }}
							className="text-3xl font-bold text-foreground mb-12"
						>
							Featured Projects
						</motion.h2>

						<div className="grid lg:grid-cols-2 gap-8 mb-16">
							{featuredProjects.map((project, index) => (
								<motion.div
									key={project.id}
									initial={{ opacity: 0, y: 30 }}
									whileInView={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.6, delay: index * 0.1 }}
									viewport={{ once: true }}
									className="group"
								>
									<Card className="overflow-hidden glass-card border-red-500/20 hover-lift h-full">
										<div className="aspect-video relative overflow-hidden">
											<img
												src={project.image}
												alt={project.imageAlt}
												className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
											/>
											<div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
											<div className="absolute top-4 left-4">
												<Badge className="bg-red-600 text-white">Featured</Badge>
											</div>
										</div>

										<CardHeader>
											<div className="flex items-center justify-between">
												<Badge
													variant="outline"
													className="border-red-500/50 text-red-400"
												>
													{project.category}
												</Badge>
												<Code2 className="h-5 w-5 text-red-400" />
											</div>
											<CardTitle className="text-xl text-white group-hover:text-red-400 transition-colors duration-300">
												{project.title}
											</CardTitle>
											<dl className="space-y-4 pt-2">
												{project.details?.map((detail) => (
													<div key={detail.label}>
														<dt className="font-semibold text-red-400">{detail.label}</dt>
														<dd className="text-white leading-relaxed">{detail.text}</dd>
													</div>
												))}
											</dl>
										</CardHeader>

										<CardContent>
											<div className="flex flex-wrap gap-2">
												{project.tech.map((tech) => (
													<Badge
														key={tech}
														variant="secondary"
														className="bg-red-500/10 text-white border-red-500/30 text-xs"
													>
														{tech}
													</Badge>
												))}
											</div>
											{(project.githubUrl || project.liveUrl) && (
												<div className="flex space-x-3 pt-4">
													{project.githubUrl && (
														<Button
															size="sm"
															variant="outline"
															className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50"
															onClick={() => window.open(project.githubUrl, '_blank')}
														>
															<Github className="h-4 w-4 mr-2" />
															GitHub
														</Button>
													)}
													{project.liveUrl && (
														<Button
															size="sm"
															variant="outline"
															className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50"
															onClick={() => window.open(project.liveUrl, '_blank')}
														>
															<ExternalLink className="h-4 w-4 mr-2" />
															Visit Website
														</Button>
													)}
												</div>
											)}
										</CardContent>
									</Card>
								</motion.div>
							))}
						</div>
					</div>
				</section>
			)}

			{/* All Projects Grid */}
			<section className="py-16">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<motion.h2
						initial={{ opacity: 0, x: -20 }}
						whileInView={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.6 }}
						viewport={{ once: true }}
						className="text-3xl font-bold text-foreground mb-12"
					>
						{selectedCategory === 'All'
							? 'All Projects'
							: `${selectedCategory} Projects`}
					</motion.h2>

					<AnimatePresence>
						<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
							{filteredProjects.map((project, index) => (
								<motion.div
									key={project.id}
									layout
									initial={{ opacity: 0, scale: 0.9 }}
									animate={{ opacity: 1, scale: 1 }}
									exit={{ opacity: 0, scale: 0.9 }}
									transition={{ duration: 0.4, delay: index * 0.05 }}
									className="group"
								>
									<Card className="h-full glass-card border-red-500/20 hover-lift transition-all duration-300 overflow-hidden">
										{/* Project Image */}
										<div className="relative h-48 overflow-hidden">
											<img
												src={project.image}
												alt={project.imageAlt}
												className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
												onError={(e) => {
													// Fallback to placeholder if image fails to load
													const target = e.target as HTMLImageElement;
													target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMzMzIi8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlIE5vdCBGb3VuZDwvdGV4dD4KPC9zdmc+';
												}}
											/>
											<div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
											
											{/* Action buttons overlay */}
											<div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
												{project.githubUrl && (
													<Button
														size="sm"
														variant="secondary"
														className="h-8 w-8 p-0 bg-background/80 hover:bg-background text-white border-red-500/30"
														onClick={() => window.open(project.githubUrl, '_blank')}
														title="View on GitHub"
													>
														<Github className="h-4 w-4" />
													</Button>
												)}
												{project.liveUrl && (
													<Button
														size="sm"
														variant="secondary"
														className="h-8 w-8 p-0 bg-background/80 hover:bg-background text-white border-red-500/30"
														onClick={() => window.open(project.liveUrl, '_blank')}
														title={!project.githubUrl ? 'Visit Website' : 'View Live Demo'}
													>
														<ExternalLink className="h-4 w-4" />
													</Button>
												)}
											</div>
										</div>

										<CardHeader className="space-y-4">
											<div className="flex items-center justify-between">
												<Badge
													variant="outline"
													className="text-xs border-red-500/50 text-red-400"
												>
													{project.category}
												</Badge>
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
											<div className="flex flex-wrap gap-2 mb-4">
												{project.tech.slice(0, 4).map((tech) => (
													<Badge
														key={tech}
														variant="secondary"
														className="text-xs bg-red-500/10 text-white border-red-500/30"
													>
														{tech}
													</Badge>
												))}
												{project.tech.length > 4 && (
													<Badge
														variant="secondary"
														className="text-xs bg-muted text-white"
													>
														+{project.tech.length - 4} more
													</Badge>
												)}
											</div>

											{/* Action buttons in card footer */}
											<div className="flex space-x-3 pt-2">
												{project.githubUrl && (
													<Button
														size="sm"
														variant="outline"
														className={`${project.liveUrl ? 'flex-1' : 'w-full'} border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50`}
														onClick={() => window.open(project.githubUrl, '_blank')}
													>
														<Github className="h-4 w-4 mr-2" />
														GitHub
													</Button>
												)}
												{project.liveUrl && (
													<Button
														size="sm"
														variant="outline"
														className={`${project.githubUrl ? 'flex-1' : 'w-full'} border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50`}
														onClick={() => window.open(project.liveUrl, '_blank')}
													>
														<ExternalLink className="h-4 w-4 mr-2" />
														{!project.githubUrl ? 'Visit Website' : 'Live Demo'}
													</Button>
												)}
											</div>
										</CardContent>
									</Card>
								</motion.div>
							))}
						</div>
					</AnimatePresence>

					{filteredProjects.length === 0 && (
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							className="text-center py-12"
						>
							<Code2 className="h-16 w-16 text-white mx-auto mb-4" />
							<h3 className="text-xl font-semibold text-white mb-2">
								No projects found
							</h3>
							<p className="text-white">
								Try adjusting your search or filter criteria.
							</p>
						</motion.div>
					)}
				</div>
			</section>
		</div>
	);
}