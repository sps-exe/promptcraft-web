// Written by hand so visitors can see the idea without an API key. Every line except the first
// answers one margin note, and `answer` says how the AI's reply changes when that line is rubbed out.
export const EXAMPLES = [
  {
    label: 'Explanation',
    mode: 'analytical',
    original: 'explain how vaccines work',
    enhanced: 'Explain how vaccines train the immune system. Write it for a school student. Cover the first shot and why some vaccines need a booster. Use one comparison from everyday life. Keep it under 60 words.',
    answer: [
      { note: 'who', text: 'A vaccine shows your body a harmless piece of a germ, so it can practise fighting it.', without: 'Vaccines present antigens to naive lymphocytes, which triggers clonal expansion.', lost: 'The AI guessed that a medical student was asking.' },
      { note: 'example', text: 'It is like showing a guard a photo of the thief before the thief arrives.', without: '', lost: 'The picture that makes it easy to remember is gone.' },
      { note: 'parts', text: 'After a while your body forgets the germ. A booster reminds it.', without: 'Vaccination is widely regarded as important for public health.', lost: 'The booster is never explained. You get a general sentence instead.' },
      { note: 'length', text: '', without: 'The history of vaccination begins in 1796, when Edward Jenner noticed that... (it goes on for 640 more words)', lost: 'No limit, so the answer becomes an essay.' }
    ]
  },
  {
    label: 'Email',
    mode: 'email',
    original: 'email my professor about a missed exam',
    enhanced: 'Write an email to my professor about a missed exam. Give the reason as [why I missed it] and the day as [exam date]. Ask politely for one chance to write it again. Keep the tone respectful. Keep it under 80 words.',
    answer: [
      { note: 'tone', text: 'Dear Professor,', without: 'Hey Prof!!', lost: 'The AI guessed how close you two are.' },
      { note: 'facts', text: 'I missed the exam on [exam date] because [why I missed it].', without: 'I missed Friday\'s chemistry exam because I had to attend my grandmother\'s funeral.', lost: 'The AI made up a funeral. Send this and you are in trouble.' },
      { note: 'want', text: 'Could I please have one chance to write it on another day?', without: 'I just wanted to let you know.', lost: 'The email never asks for a new exam.' },
      { note: 'length', text: 'Thank you for your time.', without: 'I have always held your course in the highest regard, and in these difficult weeks I have thought deeply about... (two more pages)', lost: 'No limit, so a busy professor stops reading.' }
    ]
  },
  {
    label: 'Picture',
    mode: 'image',
    original: 'draw a cat in space',
    enhanced: 'Draw a cat in space, floating beside a round spaceship window. It is ginger and wears a white spacesuit. Earth shines behind it. Soft sunlight comes from the left. Paint it like a children\'s book.',
    answer: [
      { note: 'view', lost: 'The cat is far away and the window is gone.' },
      { note: 'look', lost: 'A plain grey cat, with no spacesuit.' },
      { note: 'place', lost: 'No Earth. It could be any dark room.' },
      { note: 'light', lost: 'No sun, so the picture is dull and flat.' },
      { note: 'style', lost: 'The AI picked a pencil sketch.' }
    ]
  }
];
