import { motion } from 'framer-motion';
import { Calendar, MapPin, Award } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { earlierRoles, roles } from '../data/profile';

export function ExperiencePage() {
	return (
		<div className="min-h-screen pt-16">
			{/* Hero Section */}
			<section className="py-20 relative overflow-hidden">
				<div className="absolute inset-0 bg-gradient-to-br from-red-950/30 via-background to-red-900/20"></div>

				<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
					<motion.div
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.8 }}
						className="text-center mb-16"
					>
						<h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
							<span className="bg-gradient-to-r from-foreground via-red-400 to-red-600 bg-clip-text text-transparent">
								Experience
							</span>
						</h1>
						<p className="text-xl text-white max-w-3xl mx-auto leading-relaxed">
							Research, software engineering and systems work, most recent first.
						</p>
					</motion.div>
				</div>
			</section>

			{/* Experience Timeline */}
			<section className="py-16">
				<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="relative">
						{/* Timeline line */}
						<div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-red-500 via-red-400 to-red-300"></div>

						<div className="space-y-12">
							{roles.map((experience, index) => (
								<motion.div
									key={`${experience.organization}-${experience.dates}`}
									initial={{ opacity: 0, x: -50 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ duration: 0.6, delay: index * 0.1 }}
									className="relative ml-16"
								>
									{/* Timeline dot */}
									<div
										className={`absolute -left-20 top-6 w-4 h-4 rounded-full border-4 border-background ${
											experience.current ? 'bg-red-500 pulse-glow' : 'bg-red-300'
										} shadow-lg`}
									></div>

									<Card className="glass-card border-red-500/20 hover-lift">
										<CardHeader className="space-y-4">
											<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
												<div>
													<CardTitle className="text-xl text-white">
														{experience.title}
													</CardTitle>
													<CardDescription className="text-red-400 font-medium text-lg">
														{experience.organization}
													</CardDescription>
												</div>
												{experience.current && (
													<Badge className="bg-green-500/20 text-green-400 border-green-500/30 w-fit">
														<div className="w-2 h-2 bg-green-400 rounded-full mr-2 pulse-glow"></div>
														Current
													</Badge>
												)}
											</div>

											<div className="flex flex-wrap gap-4 text-sm text-white">
												<div className="flex items-center space-x-2">
													<Calendar className="h-4 w-4" />
													<span>{experience.dates}</span>
												</div>
												<div className="flex items-center space-x-2">
													<MapPin className="h-4 w-4" />
													<span>{experience.location}</span>
												</div>
											</div>

											<p className="text-white leading-relaxed">
												{experience.summary}
											</p>
										</CardHeader>

										<CardContent>
											<div className="space-y-3">
												<h4 className="font-medium text-white flex items-center space-x-2">
													<Award className="h-4 w-4 text-red-400" />
													<span>Highlights</span>
												</h4>
												<ul className="space-y-2">
													{experience.highlights.map((achievement, idx) => (
														<li key={idx} className="flex items-start space-x-3">
															<div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
															<span className="text-white">{achievement}</span>
														</li>
													))}
												</ul>
											</div>
										</CardContent>
									</Card>
								</motion.div>
							))}
						</div>
					</div>

					{/* Earlier roles */}
					<div className="mt-16">
						<h2 className="text-2xl font-bold text-white mb-6">Earlier Roles</h2>
						<Card className="glass-card border-red-500/20">
							<CardContent className="p-6 divide-y divide-red-500/20">
								{earlierRoles.map((role) => (
									<div key={role.title} className="py-4 first:pt-0 last:pb-0">
										<div className="flex flex-col sm:flex-row sm:justify-between gap-1">
											<h3 className="font-semibold text-white">{role.title}</h3>
											<span className="text-sm text-muted-foreground whitespace-nowrap">{role.dates}</span>
										</div>
										<p className="text-red-400 text-sm">{role.organization}</p>
										<p className="text-white mt-1">{role.summary}</p>
									</div>
								))}
							</CardContent>
						</Card>
					</div>
				</div>
			</section>
		</div>
	);
}