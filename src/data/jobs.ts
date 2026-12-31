export interface Job {
  time: string
  title: string
  place: string
  text?: string
  links?: { label: string; href: string }[]
}

// Newest first. The timeline, the resume and the number keys use this list.
export const jobs: Job[] = [
  { time: '2023/12 to present', title: 'Backend developer, unofficial tool guy', place: '97 Technology' },
  {
    time: '2022/06 to 2023/05',
    title: 'Backend developer',
    place: 'Brilltek Technology',
    text: 'Worked on the backend of a customer management system (CRM) and on an IoT project. Also wrote scripts that kept ticket status in sync between GitLab and Notion.'
  },
  {
    time: '2021/09 to 2022/06',
    title: 'Intern assistant engineer',
    place: 'Tankong Precision Technology',
    text: "Automated the collection of tariff data and linked it to the company's Digiwin ERP system. Automated the sales team's daily and monthly reports. Also collected data from external CRM systems that were hard to automate."
  }
]

export const degree: Job = {
  time: '2018/09 to 2022/06',
  title: 'Information Management, double major in Computer Science',
  place: 'National Chung Hsing University',
  links: [
    { label: 'Education', href: '/education' },
    { label: 'College project (in Chinese)', href: '/independent-study-cs' }
  ]
}
