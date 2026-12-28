// Web-size copies. The full-size originals are in ../assets.
import DeltaChiWebsite from '../assets/web/DeltaChiWebsite.webp';
import ragChatbot from '../assets/web/ragChatbot.webp';
import websiteChecker from '../assets/web/websiteChecker.webp';
import algovizSortingAlgo from '../assets/web/algovizSortingAlgo.webp';
import recipeSharing_Hub from '../assets/web/recipeSharing_Hub.webp';
import socioeconimic_project from '../assets/web/socioeconimic_project.webp';
import campusFood from '../assets/web/campus-food.webp';
import game2048 from '../assets/web/2048.webp';
import pixelPomodoro from '../assets/web/pixel-pomodoro.webp';
import digiWhiteboard from '../assets/web/digiWhiteboard.webp';
import bookReview from '../assets/web/Book_review.webp';
import huffmanEncoding from '../assets/web/HuffmanEncodig.webp';
import portfolioWebsite from '../assets/web/portfolio.webp';
import reselliq from '../assets/web/reselliq.webp';
import agrisense from '../assets/web/agrisense.webp';
import couponCampaign from '../assets/web/couponCampaign.webp';
import pinkerton from '../assets/web/pinkerton.webp';
import nycTaxi from '../assets/web/nycTaxi.webp';

// Export all project images
export const projectImages = {
  DeltaChiWebsite,
  ragChatbot,
  websiteChecker,
  algovizSortingAlgo,
  recipeSharing_Hub,
  socioeconimic_project,
  campusFood,
  game2048,
  pixelPomodoro,
  digiWhiteboard,
  bookReview,
  huffmanEncoding,
  portfolioWebsite,
  reselliq,
  agrisense,
  couponCampaign,
  pinkerton,
  nycTaxi,
};

// Helper function to get image by name
export const getProjectImage = (imageName: string): string => {
  return projectImages[imageName as keyof typeof projectImages] || '';
};
