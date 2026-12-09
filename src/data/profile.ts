interface Profile {
  name: string;
  headline: string;
  bio: string;
  location: string;
  links: {
    github: string;
    linkedin: string;
    email: string;
  };
  languages: { name: string; proficiency: string }[];
  education: {
    field: string;
    institution: string;
    startDate: string;
    endDate: string;
  };
}

export const profile: Profile = {
  name: 'José Auyón',
  headline: 'Senior Software Engineer: backend, platform & applied AI',
  bio: 'Senior Software Engineer at HTEC Group with production ownership of enterprise media platforms. Backend and platform engineering, cross-team integration architecture, and applied AI for real business workflows.',
  location: 'Guatemala City, Guatemala · remote',
  links: {
    github: 'https://github.com/auyjos',
    linkedin: 'https://linkedin.com/in/jose-auyon',
    email: 'mailto:auyon.joseandres@gmail.com',
  },
  languages: [
    { name: 'Spanish', proficiency: 'native' },
    { name: 'English', proficiency: 'C2' },
    { name: 'French', proficiency: 'A1' },
    { name: 'Japanese', proficiency: 'N5' },
  ],
  education: {
    field: 'Computer Science',
    institution: 'Universidad del Valle de Guatemala',
    startDate: '2021',
    endDate: '2025',
  },
};
