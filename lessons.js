// Добавляйте уроки в этот массив. У каждого слова должны быть en, ru и group.
const LESSONS = [
  { id: 'lesson-1', title: 'Урок 1', subtitle: 'Семья, вопросы и предлоги', words: [
    {en:'family',ru:'семья',group:'Семья'}, {en:'friend',ru:'друг',group:'Семья'}, {en:'aunt',ru:'тётя',group:'Семья'},
    {en:'brother',ru:'брат',group:'Семья'}, {en:'child',ru:'ребёнок',group:'Семья'}, {en:'children',ru:'дети',group:'Семья'},
    {en:'cousin',ru:'двоюродный брат или сестра',group:'Семья'}, {en:'daughter',ru:'дочь',group:'Семья'}, {en:'father',ru:'отец',group:'Семья'}, {en:'dad',ru:'папа',group:'Семья'},
    {en:'grandchild',ru:'внук или внучка',group:'Семья'}, {en:'grandchildren',ru:'внуки',group:'Семья'}, {en:'granddaughter',ru:'внучка',group:'Семья'},
    {en:'grandfather',ru:'дедушка',group:'Семья'}, {en:'grandmother',ru:'бабушка',group:'Семья'}, {en:'grandparent',ru:'дедушка или бабушка',group:'Семья'},
    {en:'grandson',ru:'внук',group:'Семья'}, {en:'mother',ru:'мать',group:'Семья'}, {en:'mom',ru:'мама',group:'Семья'}, {en:'nephew',ru:'племянник',group:'Семья'},
    {en:'niece',ru:'племянница',group:'Семья'}, {en:'parents',ru:'родители',group:'Семья'}, {en:'sister',ru:'сестра',group:'Семья'},
    {en:'son',ru:'сын',group:'Семья'}, {en:'uncle',ru:'дядя',group:'Семья'}, {en:'wife',ru:'жена',group:'Семья'},
    {en:'how',ru:'как',group:'Вопросы'}, {en:'what',ru:'что',group:'Вопросы'}, {en:'where',ru:'где',group:'Вопросы'},
    {en:'when',ru:'когда',group:'Вопросы'}, {en:'who',ru:'кто',group:'Вопросы'}, {en:'why',ru:'почему',group:'Вопросы'}, {en:'questions',ru:'вопросы',group:'Вопросы'},
    {en:'on',ru:'на',group:'Предлоги'}, {en:'in',ru:'в',group:'Предлоги'}, {en:'under',ru:'под',group:'Предлоги'},
    {en:'by',ru:'у, рядом с',group:'Предлоги'}, {en:'next to',ru:'рядом с, вплотную',group:'Предлоги'}, {en:'near',ru:'возле, недалеко от',group:'Предлоги'}, {en:'in front of',ru:'перед',group:'Предлоги'}, {en:'behind',ru:'за, позади',group:'Предлоги'}, {en:'between',ru:'между',group:'Предлоги'},
    {en:'languages',ru:'языки',group:'Другие слова'}, {en:'too',ru:'тоже',group:'Другие слова'}, {en:'speaks',ru:'говорит',group:'Другие слова'},
    {en:'because',ru:'потому что',group:'Другие слова'}, {en:'home',ru:'дом',group:'Другие слова'}, {en:'men',ru:'мужчины',group:'Другие слова'},
    {en:'pets',ru:'домашние животные',group:'Другие слова'}, {en:'skills',ru:'навыки',group:'Другие слова'}, {en:'things',ru:'вещи',group:'Другие слова'},
    {en:'favourite',ru:'любимый',group:'Другие слова'}, {en:'cellphone',ru:'мобильный телефон',group:'Другие слова'}, {en:'dancing',ru:'танцы',group:'Другие слова'},
    {en:'happy',ru:'счастливый',group:'Другие слова'}, {en:'Mr',ru:'мистер (обращение к мужчине)',group:'Обращения'}, {en:'Mrs',ru:'миссис (обращение к замужней женщине)',group:'Обращения'},
    {en:'Miss',ru:'мисс (обращение к незамужней женщине)',group:'Обращения'}, {en:'Ms',ru:'мисс / миз (без указания семейного положения)',group:'Обращения'}
  ]}
];
