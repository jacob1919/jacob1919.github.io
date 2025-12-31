/**
 * Articles Data & Types
 * Complete article data with full content for detail pages
 */

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  tags: string[];
  image: string;
  author: string;
  readTime: number; // in minutes
}

export const articles: Article[] = [
  {
    id: "0",
    title: "PIMPLE PATTERN: POINTER TO IMPLEMENTATION",
    excerpt:
      "Pimple stands for pointer to implementation. Without using Pimple, even a tiny change in your class can force a full recompile of all dependent files.",
    content: `
Pimple stands for pointer to implementation. Without using Pimple,  even a tiny change in your class  can force a full recompile of all dependent files. With pimple, only the CPP file needs to be recompiled.
- Reduce compile time dependencies
- Keeps header files clean
- Improve encapsulation


以 Logger 类为例
\`\`\`cpp
class Logger{
public:
\tstatic Logger& GetInstance();

\tvoid Log(const std::string& message);
private:
\tLogger();
\t~Logger();
\tLogger(const Logger&) = delete;
\tLogger& operator=(const Logger&) = delete;

\tclass Imple;                             //前向声明
\tstd::unique_ptr<Imple> m_pImple;\\t\\t //指向 Imple 实例的指针
};
\`\`\`

\`class Imple;\` 与 \`std::unique_ptr<Imple> m_pImpl;\`  
→ **PIMPL 核心**：把"真正干活"的类只留一个前向声明，源文件里才看到完整定义。  
好处：修改实现不用重新编译所有 \`#include "Logger.h"\` 的文件，大项目编译速度翻倍。

### m_pImpl是指向 \`Imple\` 实例的指针

\`m_pImpl\` **本身**并不是 \`Imple\` 类的实例，而是一个**指向 \`Imple\` 实例的指针**（具体来说是 \`std::unique_ptr<Imple>\`，即"独占式智能指针"）。


\`m_pImpl\` **拥有并管理**一个**堆上**的 \`Imple\` 对象；  

------------------------------------------------
内存示意图（64-bit 系统）

\`\`\`
Logger 对象（栈或堆）
┌----------------┐
│ 其他成员...    │
│ m_pImpl ───────┼------┐
└----------------┘      │
                        ▼
               堆上分配的 Imple 实例
               ┌----------------┐
               │ m_logFile      │
               │ m_mutex        │
               │ ...            │
               └----------------┘
\`\`\`

------------------------------------------------
验证代码

\`\`\`cpp
static_assert(sizeof(m_pImpl) == sizeof(void*)); // 只是一个指针大小
std::cout << typeid(m_pImpl).name() << '\\\\n';     // 输出 unique_ptr...
std::cout << typeid(*m_pImpl).name() << '\\\\n';    // 输出 Imple
\`\`\`

### 创建 \`Imple\` 实例

真正的 \`Imple\` 实例由 \`std::make_unique<Impl>()\` 在**堆**上创建，并由 \`m_pImpl\` 负责自动释放。

\`\`\`cpp
Logger::Logger() 
\\t: m_pImple(std::make_unique<Logger::Imple>()){}
\`\`\`
    `,
    date: "2024-01-20",
    tags: ["c++", "design-pattern", "performance"],
    image: "",
    author: "Code Architect",
    readTime: 8,
  },
  {
    id: "1",
    title: "THE RISE OF 8-BIT COMPUTING",
    excerpt:
      "Exploring the golden age of 8-bit computing and its lasting impact on modern technology.",
    content: `
# The Rise of 8-Bit Computing

The 8-bit era represents one of the most transformative periods in computing history. From the early 1970s through the 1980s, 8-bit processors powered everything from personal computers to arcade games.

## The Golden Age Begins

The introduction of the Intel 8008 in 1972 marked the beginning of the 8-bit revolution. This processor, along with its successors like the 8080 and 8085, became the foundation for early personal computers.

### Key Milestones

- **1975**: Altair 8800 launches, sparking the personal computer revolution
- **1977**: Apple II, Commodore PET, and TRS-80 released
- **1983**: Commodore 64 becomes the best-selling computer of all time
- **1985**: Nintendo Entertainment System (NES) revitalizes the gaming industry

## Technical Innovation Under Constraints

8-bit systems operated under severe memory and processing constraints. Programmers had to be incredibly creative to achieve impressive results with just 64KB of RAM.

### Optimization Techniques

- Machine code optimization
- Clever memory management
- Sprite-based graphics
- Chiptune music composition

## Legacy and Impact

The innovations born from 8-bit constraints continue to influence modern computing. The efficiency principles, creative problem-solving, and iconic visual style remain relevant today.
    `,
    date: "2024-01-15",
    tags: ["retro", "computing", "history"],
    image: "",
    author: "Tech Historian",
    readTime: 6,
  },
  {
    id: "2",
    title: "PIXEL ART MASTERY GUIDE",
    excerpt:
      "Learn the fundamentals of pixel art creation and master the techniques used by retro game developers.",
    content: `
# Pixel Art Mastery Guide

Pixel art is a form of digital art where images are edited on the pixel level. It's a unique art form that combines technical skill with creative vision.

## Understanding Pixel Art

Pixel art emerged from the technical limitations of early computer graphics. With limited color palettes and screen resolutions, artists had to be strategic about every pixel placed.

## Core Techniques

### Color Palette Selection
- Limited color palettes (16-256 colors)
- Dithering techniques
- Color ramps for shading

### Anti-aliasing and Smoothing
- Jagged line smoothing
- Proper edge treatment
- Maintaining readability

### Animation Principles
- Frame-by-frame animation
- Sprite sheet organization
- Smooth motion with limited frames

## Tools and Workflow

Modern pixel art tools include:
- Aseprite
- Piskel
- GraphicsGale
- PyxelEdit

## Creating Your First Sprite

Start with simple shapes and gradually increase complexity. Practice is key to mastering pixel art.
    `,
    date: "2024-01-10",
    tags: ["pixel-art", "tutorial", "graphics"],
    image: "",
    author: "Art Director",
    readTime: 7,
  },
  {
    id: "3",
    title: "NOSTALGIA IN WEB DESIGN",
    excerpt:
      "How retro aesthetics are making a comeback in modern web design and why users love it.",
    content: `
# Nostalgia in Web Design

Retro aesthetics have made a surprising comeback in contemporary web design. This trend reflects a deeper human desire to connect with the past while embracing modern technology.

## The Psychology of Nostalgia

Nostalgia is a powerful emotional force. It evokes feelings of comfort, familiarity, and authenticity. In our fast-paced digital world, retro design offers a respite.

## Design Elements

### Visual Style
- Pixel-based graphics
- Limited color palettes
- CRT monitor effects
- Scanline overlays

### Typography
- Bitmap fonts
- Monospace typefaces
- Retro-inspired custom fonts

### Layout Patterns
- Grid-based layouts
- Terminal-like interfaces
- Card-based designs

## Modern Implementation

Contemporary designers blend retro aesthetics with modern UX principles:
- Responsive design
- Accessibility standards
- Performance optimization
- Mobile-first approach

## Why It Works

Retro design stands out in a sea of minimalist, flat design. It tells a story and creates emotional connections with users who grew up with these technologies.
    `,
    date: "2024-01-05",
    tags: ["design", "nostalgia", "web"],
    image: "",
    author: "Design Strategist",
    readTime: 5,
  },
  {
    id: "4",
    title: "BUILDING A GAME BOY EMULATOR",
    excerpt:
      "A deep dive into emulation technology and how to build your own Game Boy emulator from scratch.",
    content: `
# Building a Game Boy Emulator

Emulation is the process of simulating one computer system using another. Building a Game Boy emulator is an excellent way to understand low-level computing concepts.

## Understanding the Hardware

The original Game Boy featured:
- 8-bit Z80 processor
- 8KB of RAM
- 32KB cartridge ROM
- 160×144 pixel LCD display
- 4-level grayscale graphics

## Emulation Architecture

### CPU Emulation
- Instruction decoding
- Register management
- Memory addressing
- Clock cycle timing

### Graphics Rendering
- Tile-based rendering
- Sprite handling
- Background layers
- Palette management

### Audio Processing
- Sound channel emulation
- Wave generation
- Envelope control

## Development Steps

1. Study the Z80 instruction set
2. Implement CPU core
3. Add memory management
4. Implement graphics
5. Add audio support
6. Load and run ROMs
7. Optimize performance

## Popular Emulators

- Gambatte
- MGBA
- Emulicious
- BGB

Building an emulator teaches valuable lessons about computer architecture and low-level programming.
    `,
    date: "2023-12-28",
    tags: ["emulation", "gameboy", "programming"],
    image: "",
    author: "Emulation Expert",
    readTime: 9,
  },
  {
    id: "5",
    title: "RETRO GAMING COMMUNITIES",
    excerpt:
      "Exploring the vibrant communities dedicated to preserving and celebrating retro gaming culture.",
    content: `
# Retro Gaming Communities

The retro gaming community is a thriving ecosystem of enthusiasts, collectors, and developers dedicated to preserving gaming history.

## Community Spaces

### Online Forums
- Reddit communities
- Specialized forums
- Discord servers
- Social media groups

### Physical Meetups
- Gaming conventions
- Collector meetups
- Museum exhibitions
- Arcade bars

## Preservation Efforts

Communities work tirelessly to:
- Archive games and documentation
- Maintain hardware
- Create emulators
- Document history
- Share knowledge

## Collecting Culture

Retro gaming collecting has become a serious hobby:
- Cartridge hunting
- Hardware restoration
- Box and manual preservation
- Grading and authentication

## The Impact

These communities ensure that gaming history is preserved for future generations. They celebrate the artistry and innovation of early game developers.

## Getting Involved

- Join online communities
- Attend gaming events
- Start a collection
- Contribute to preservation projects
- Share your passion
    `,
    date: "2023-12-20",
    tags: ["gaming", "community", "culture"],
    image: "",
    author: "Community Manager",
    readTime: 6,
  },
  {
    id: "6",
    title: "CHIPTUNE MUSIC PRODUCTION",
    excerpt:
      "The art and science of creating chiptune music using 8-bit sound synthesis and modern tools.",
    content: `
# Chiptune Music Production

Chiptune music, also known as chip music or 8-bit music, is the sound of early video games and computers. Today, it remains a vibrant and evolving art form.

## The Sound of the 8-Bit Era

Early gaming systems had severe audio limitations:
- Limited sound channels
- Simple waveforms
- No sample playback
- Fixed frequency ranges

## Sound Synthesis Basics

### Waveform Types
- Square waves
- Triangle waves
- Sawtooth waves
- Noise channels

### Envelope Control
- Attack
- Decay
- Sustain
- Release (ADSR)

## Creating Chiptune Music

### Tools
- FamiTracker
- Deflemask
- Pico-8
- LSDJ

### Composition Techniques
- Arpeggios
- Vibrato effects
- Pitch bending
- Rhythm patterns

## Modern Chiptune

Contemporary chiptune artists blend:
- Classic 8-bit sounds
- Modern production techniques
- Complex compositions
- Emotional storytelling

## Notable Artists

- Anamanaguchi
- Chipzel
- Bit Shifter
- Goto80

Chiptune music proves that creative constraints lead to innovation and artistic expression.
    `,
    date: "2023-12-15",
    tags: ["music", "audio", "chiptune"],
    image: "",
    author: "Music Producer",
    readTime: 7,
  },
];


/**
 * Get all unique tags from articles
 */
export function getAllTags(): string[] {
  const tagSet = new Set<string>();
  articles.forEach(article => {
    article.tags.forEach(tag => tagSet.add(tag));
  });
  return Array.from(tagSet).sort();
}

/**
 * Get articles by tag
 */
export function getArticlesByTag(tag: string): Article[] {
  return articles.filter(article => article.tags.includes(tag));
}


/**
 * Get article by ID
 */
export function getArticleById(id: string): Article | undefined {
  return articles.find(article => article.id === id);
}
