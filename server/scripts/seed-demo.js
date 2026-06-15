import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../../.env') });

await mongoose.connect(process.env.MONGO_URI);
console.log('Connected to MongoDB');

// ─── Schemas ──────────────────────────────────────────────────────────────────

const User = mongoose.model('User', new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  password: String,
  role: { type: String, enum: ['admin', 'student'], default: 'student' },
  isFirstLogin: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}));

const Course = mongoose.model('Course', new mongoose.Schema({
  title: String,
  description: String,
  enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  lessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
  createdAt: { type: Date, default: Date.now },
}));

const Lesson = mongoose.model('Lesson', new mongoose.Schema({
  title: String,
  htmlContent: String,
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  availableAt: Date,
  createdAt: { type: Date, default: Date.now },
}));

const Quiz = mongoose.model('Quiz', new mongoose.Schema({
  title: String,
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
  questions: [{
    prompt: String,
    options: [String],
    correctAnswers: [Number],
  }],
  passingScore: { type: Number, default: 70 },
  createdAt: { type: Date, default: Date.now },
}));

const QuizAttempt = mongoose.model('QuizAttempt', new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
  answers: [Number],
  score: Number,
  passed: Boolean,
  createdAt: { type: Date, default: Date.now },
}));

// ─── Nettoyage ─────────────────────────────────────────────────────────────────

await Promise.all([
  Course.deleteMany({}),
  Lesson.deleteMany({}),
  Quiz.deleteMany({}),
  QuizAttempt.deleteMany({}),
  User.deleteMany({ role: 'student' }),
]);
console.log('Collections nettoyées');

// ─── Étudiants ─────────────────────────────────────────────────────────────────

const hash = async (p) => bcrypt.hash(p, 10);

const students = await User.insertMany([
  { email: 'marie.dupont@epitech.eu', password: await hash('Student1234!'), role: 'student', isFirstLogin: false },
  { email: 'lucas.martin@epitech.eu', password: await hash('Student1234!'), role: 'student', isFirstLogin: false },
  { email: 'chloe.bernard@epitech.eu', password: await hash('Student1234!'), role: 'student', isFirstLogin: false },
  { email: 'thomas.leroy@epitech.eu', password: await hash('Student1234!'), role: 'student', isFirstLogin: true },
]);
console.log(`✓ ${students.length} étudiants créés`);

const past = (days) => new Date(Date.now() - days * 86400_000);
const future = (days) => new Date(Date.now() + days * 86400_000);

// ─── Cours 1 : JavaScript Fondamentaux ─────────────────────────────────────────

const l1_1 = await Lesson.create({
  title: 'Introduction à JavaScript',
  htmlContent: `<h1>Introduction à JavaScript</h1>
<p>JavaScript est le langage de programmation du web. Il permet de rendre les pages interactives.</p>
<h2>Variables</h2>
<pre><code>let nom = "Alice";
const age = 25;
var ville = "Paris"; // déprécié</code></pre>
<h2>Types de données</h2>
<ul>
  <li><strong>String</strong> : chaîne de caractères</li>
  <li><strong>Number</strong> : nombre</li>
  <li><strong>Boolean</strong> : vrai ou faux</li>
  <li><strong>Array</strong> : tableau</li>
  <li><strong>Object</strong> : objet</li>
</ul>
<p>JavaScript est un langage dynamiquement typé : une variable peut changer de type.</p>`,
  availableAt: past(30),
});

const l1_2 = await Lesson.create({
  title: 'Fonctions et Portée',
  htmlContent: `<h1>Fonctions en JavaScript</h1>
<p>Une fonction est un bloc de code réutilisable.</p>
<h2>Déclaration de fonction</h2>
<pre><code>function saluer(nom) {
  return "Bonjour " + nom;
}
console.log(saluer("Alice")); // "Bonjour Alice"</code></pre>
<h2>Fonctions fléchées (ES6)</h2>
<pre><code>const saluer = (nom) => "Bonjour " + nom;</code></pre>
<h2>Portée (Scope)</h2>
<p>Les variables déclarées avec <code>let</code> et <code>const</code> ont une portée de bloc.</p>
<pre><code>if (true) {
  let x = 10;
}
// x n'est pas accessible ici</code></pre>`,
  availableAt: past(25),
});

const l1_3 = await Lesson.create({
  title: 'Manipulation du DOM',
  htmlContent: `<h1>Le DOM en JavaScript</h1>
<p>Le DOM (Document Object Model) représente la structure HTML d'une page web.</p>
<h2>Sélectionner des éléments</h2>
<pre><code>const titre = document.getElementById("titre");
const boutons = document.querySelectorAll(".btn");</code></pre>
<h2>Modifier des éléments</h2>
<pre><code>titre.textContent = "Nouveau titre";
titre.style.color = "blue";</code></pre>
<h2>Écouter des événements</h2>
<pre><code>bouton.addEventListener("click", () => {
  alert("Cliqué !");
});</code></pre>`,
  availableAt: past(20),
});

const l1_4 = await Lesson.create({
  title: 'Promesses et Async/Await',
  htmlContent: `<h1>Programmation Asynchrone</h1>
<p>JavaScript est mono-thread mais gère l'asynchrone via les Promesses.</p>
<h2>Promesse</h2>
<pre><code>const maPromesse = new Promise((resolve, reject) => {
  setTimeout(() => resolve("Succès !"), 1000);
});
maPromesse.then(result => console.log(result));</code></pre>
<h2>Async / Await</h2>
<pre><code>async function fetchData() {
  const response = await fetch("/api/data");
  const data = await response.json();
  return data;
}</code></pre>`,
  availableAt: past(10),
});

const l1_5 = await Lesson.create({
  title: 'ES6+ : Les nouvelles fonctionnalités',
  htmlContent: `<h1>ES6 et au-delà</h1>
<h2>Destructuration</h2>
<pre><code>const { nom, age } = personne;
const [premier, ...reste] = tableau;</code></pre>
<h2>Spread Operator</h2>
<pre><code>const fusion = [...arr1, ...arr2];
const copie = { ...objet, newProp: "valeur" };</code></pre>
<h2>Template Literals</h2>
<pre><code>const message = \`Bonjour \${nom}, tu as \${age} ans.\`;</code></pre>
<h2>Modules</h2>
<pre><code>export const PI = 3.14;
import { PI } from "./constantes.js";</code></pre>`,
  availableAt: future(2),
});

const course1 = await Course.create({
  title: 'JavaScript Fondamentaux',
  description: 'Maîtrisez les bases du JavaScript moderne : variables, fonctions, DOM et programmation asynchrone.',
  enrolledStudents: [students[0]._id, students[1]._id, students[2]._id],
  lessons: [l1_1._id, l1_2._id, l1_3._id, l1_4._id, l1_5._id],
});
await Lesson.updateMany({ _id: { $in: [l1_1._id, l1_2._id, l1_3._id, l1_4._id, l1_5._id] } }, { course: course1._id });

const q1_1 = await Quiz.create({
  title: 'QCM — Variables et Types',
  course: course1._id,
  lesson: l1_1._id,
  passingScore: 60,
  questions: [
    { prompt: 'Quel mot-clé utilise-t-on pour déclarer une constante en JS ?', options: ['var', 'let', 'const', 'def'], correctAnswers: [2] },
    { prompt: 'Quel est le type de `typeof null` en JavaScript ?', options: ['null', 'undefined', 'object', 'string'], correctAnswers: [2] },
    { prompt: 'Comment déclarer un tableau vide ?', options: ['let a = {}', 'let a = []', 'let a = ()', 'let a = new Array'], correctAnswers: [1] },
    { prompt: 'Quelle valeur est falsy en JavaScript ?', options: ['1', '"false"', '0', '[]'], correctAnswers: [2] },
  ],
});

const q1_2 = await Quiz.create({
  title: 'QCM — Fonctions',
  course: course1._id,
  lesson: l1_2._id,
  passingScore: 70,
  questions: [
    { prompt: 'Quelle syntaxe est une fonction fléchée valide ?', options: ['function => {}', 'const f = () => {}', 'arrow function() {}', 'def f():'], correctAnswers: [1] },
    { prompt: 'Que retourne une fonction sans instruction return ?', options: ['0', 'null', 'undefined', 'false'], correctAnswers: [2] },
    { prompt: 'Qu\'est-ce que la fermeture (closure) ?', options: ["Une fonction qui se ferme", "Une fonction qui accède aux variables de sa portée externe", "Une boucle infinie", "Un type d'objet"], correctAnswers: [1] },
  ],
});

console.log('✓ Cours 1 : JavaScript Fondamentaux créé');

// ─── Cours 2 : React & TypeScript ─────────────────────────────────────────────

const l2_1 = await Lesson.create({
  title: 'Introduction à React',
  htmlContent: `<h1>React — La bibliothèque UI de Facebook</h1>
<p>React est une bibliothèque JavaScript pour construire des interfaces utilisateur réactives.</p>
<h2>Premier composant</h2>
<pre><code>function Bonjour({ nom }) {
  return &lt;h1&gt;Bonjour {nom} !&lt;/h1&gt;;
}

// Utilisation
&lt;Bonjour nom="Alice" /&gt;</code></pre>
<h2>JSX</h2>
<p>JSX est une extension syntaxique qui ressemble à du HTML mais est transformée en JavaScript.</p>`,
  availableAt: past(20),
});

const l2_2 = await Lesson.create({
  title: 'useState et useEffect',
  htmlContent: `<h1>Les Hooks principaux de React</h1>
<h2>useState</h2>
<pre><code>import { useState } from "react";

function Compteur() {
  const [count, setCount] = useState(0);
  return (
    &lt;button onClick={() => setCount(count + 1)}&gt;
      Cliqué {count} fois
    &lt;/button&gt;
  );
}</code></pre>
<h2>useEffect</h2>
<pre><code>useEffect(() => {
  document.title = \`Compte : \${count}\`;
}, [count]); // Se ré-exécute quand count change</code></pre>`,
  availableAt: past(15),
});

const l2_3 = await Lesson.create({
  title: 'TypeScript avec React',
  htmlContent: `<h1>TypeScript — JavaScript avec des types</h1>
<h2>Typer les props</h2>
<pre><code>interface CardProps {
  title: string;
  description?: string; // optionnel
  onClick: () => void;
}

function Card({ title, description, onClick }: CardProps) {
  return (
    &lt;div onClick={onClick}&gt;
      &lt;h2&gt;{title}&lt;/h2&gt;
      {description && &lt;p&gt;{description}&lt;/p&gt;}
    &lt;/div&gt;
  );
}</code></pre>
<h2>Typer useState</h2>
<pre><code>const [user, setUser] = useState&lt;User | null&gt;(null);</code></pre>`,
  availableAt: past(8),
});

const l2_4 = await Lesson.create({
  title: 'React Router',
  htmlContent: `<h1>Navigation avec React Router</h1>
<h2>Définir les routes</h2>
<pre><code>&lt;Routes&gt;
  &lt;Route path="/" element={&lt;Home /&gt;} /&gt;
  &lt;Route path="/about" element={&lt;About /&gt;} /&gt;
  &lt;Route path="/user/:id" element={&lt;UserProfile /&gt;} /&gt;
&lt;/Routes&gt;</code></pre>
<h2>Navigation</h2>
<pre><code>import { useNavigate } from "react-router";

const navigate = useNavigate();
navigate("/dashboard"); // navigation programmatique</code></pre>`,
  availableAt: future(1),
});

const course2 = await Course.create({
  title: 'React & TypeScript',
  description: 'Développez des applications web modernes avec React 18 et TypeScript.',
  enrolledStudents: [students[0]._id, students[2]._id, students[3]._id],
  lessons: [l2_1._id, l2_2._id, l2_3._id, l2_4._id],
});
await Lesson.updateMany({ _id: { $in: [l2_1._id, l2_2._id, l2_3._id, l2_4._id] } }, { course: course2._id });

const q2_1 = await Quiz.create({
  title: 'QCM — Composants React',
  course: course2._id,
  lesson: l2_1._id,
  passingScore: 70,
  questions: [
    { prompt: 'Qu\'est-ce que JSX ?', options: ['Un framework JavaScript', 'Une extension syntaxique pour JavaScript', 'Un langage de programmation', 'Un outil de build'], correctAnswers: [1] },
    { prompt: 'Comment passer une donnée à un composant enfant en React ?', options: ['Via les states', 'Via les props', 'Via localStorage', 'Via les cookies'], correctAnswers: [1] },
    { prompt: 'Quel Hook gère l\'état local d\'un composant ?', options: ['useEffect', 'useContext', 'useState', 'useRef'], correctAnswers: [2] },
    { prompt: 'Les composants React doivent commencer par :', options: ['une minuscule', 'une majuscule', 'un underscore', 'le mot "React"'], correctAnswers: [1] },
  ],
});

const q2_2 = await Quiz.create({
  title: 'QCM — Hooks et TypeScript',
  course: course2._id,
  lesson: l2_2._id,
  passingScore: 65,
  questions: [
    { prompt: 'Que fait useEffect avec un tableau de dépendances vide [] ?', options: ["S'exécute à chaque rendu", "Ne s'exécute jamais", "S'exécute une seule fois au montage", "S'exécute au démontage"], correctAnswers: [2] },
    { prompt: 'Comment typer un state qui peut être null ou un objet User ?', options: ['useState<User>(null)', 'useState<User | null>(null)', 'useState(null as User)', 'useState<any>(null)'], correctAnswers: [1] },
    { prompt: 'En TypeScript, le `?` dans les props signifie :', options: ['Obligatoire', 'Optionnel', 'Nullable', 'Async'], correctAnswers: [1] },
  ],
});

console.log('✓ Cours 2 : React & TypeScript créé');

// ─── Cours 3 : Node.js & API REST ─────────────────────────────────────────────

const l3_1 = await Lesson.create({
  title: 'Introduction à Node.js',
  htmlContent: `<h1>Node.js — JavaScript côté serveur</h1>
<p>Node.js est un environnement d'exécution JavaScript basé sur V8 (le moteur de Chrome).</p>
<h2>Créer un serveur HTTP basique</h2>
<pre><code>import http from "http";

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Hello World!");
});

server.listen(3000);</code></pre>
<h2>Le système de modules</h2>
<pre><code>// ES Modules (moderne)
import express from "express";
export default monModule;</code></pre>`,
  availableAt: past(14),
});

const l3_2 = await Lesson.create({
  title: 'Express.js et routes',
  htmlContent: `<h1>Express.js — Framework web minimaliste</h1>
<h2>Créer une API REST</h2>
<pre><code>import express from "express";
const app = express();
app.use(express.json());

app.get("/api/users", (req, res) => {
  res.json([{ id: 1, name: "Alice" }]);
});

app.post("/api/users", (req, res) => {
  const { name } = req.body;
  res.status(201).json({ id: 2, name });
});

app.listen(4000);</code></pre>
<h2>Middleware</h2>
<p>Les middlewares sont des fonctions qui s'exécutent avant le handler de route.</p>`,
  availableAt: past(7),
});

const l3_3 = await Lesson.create({
  title: 'MongoDB et Mongoose',
  htmlContent: `<h1>MongoDB — Base de données NoSQL</h1>
<h2>Définir un schéma</h2>
<pre><code>import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "student"] },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("User", userSchema);</code></pre>
<h2>CRUD</h2>
<pre><code>// Créer
await User.create({ email: "alice@test.com", password: hash });

// Lire
const users = await User.find({ role: "student" });

// Mettre à jour
await User.findByIdAndUpdate(id, { role: "admin" });

// Supprimer
await User.findByIdAndDelete(id);</code></pre>`,
  availableAt: future(3),
});

const course3 = await Course.create({
  title: 'Node.js & API REST',
  description: 'Construisez des APIs robustes avec Node.js, Express et MongoDB.',
  enrolledStudents: [students[1]._id, students[2]._id],
  lessons: [l3_1._id, l3_2._id, l3_3._id],
});
await Lesson.updateMany({ _id: { $in: [l3_1._id, l3_2._id, l3_3._id] } }, { course: course3._id });

const q3_1 = await Quiz.create({
  title: 'QCM — Node.js Fondamentaux',
  course: course3._id,
  lesson: l3_1._id,
  passingScore: 60,
  questions: [
    { prompt: 'Sur quel moteur JavaScript est basé Node.js ?', options: ['SpiderMonkey', 'V8', 'JavaScriptCore', 'Chakra'], correctAnswers: [1] },
    { prompt: 'Quelle commande lance un script Node.js ?', options: ['node script.js', 'run script.js', 'exec script.js', 'start script.js'], correctAnswers: [0] },
    { prompt: 'Qu\'est-ce que npm ?', options: ['Un éditeur de code', 'Un gestionnaire de paquets Node', 'Un framework web', 'Un serveur HTTP'], correctAnswers: [1] },
    { prompt: 'Node.js est-il mono-thread ?', options: ['Non, il utilise plusieurs threads', 'Oui, mais gère l\'asynchrone via l\'event loop', 'Oui, sans asynchrone', 'Non, il utilise WebWorkers par défaut'], correctAnswers: [1] },
  ],
});

console.log('✓ Cours 3 : Node.js & API REST créé');

// ─── Tentatives de quiz (pour simuler de la progression) ───────────────────────

// Marie (student[0]) — bonne élève
await QuizAttempt.create({ student: students[0]._id, quiz: q1_1._id, answers: [2, 2, 1, 2], score: 100, passed: true });
await QuizAttempt.create({ student: students[0]._id, quiz: q1_2._id, answers: [1, 2, 1], score: 100, passed: true });
await QuizAttempt.create({ student: students[0]._id, quiz: q2_1._id, answers: [1, 1, 2, 1], score: 100, passed: true });
await QuizAttempt.create({ student: students[0]._id, quiz: q2_2._id, answers: [2, 1, 1], score: 100, passed: true });

// Lucas (student[1]) — résultats moyens
await QuizAttempt.create({ student: students[1]._id, quiz: q1_1._id, answers: [2, 2, 1, 0], score: 75, passed: true });
await QuizAttempt.create({ student: students[1]._id, quiz: q1_2._id, answers: [1, 2, 0], score: 67, passed: false });
await QuizAttempt.create({ student: students[1]._id, quiz: q3_1._id, answers: [1, 0, 1, 1], score: 100, passed: true });

// Chloé (student[2]) — en progression
await QuizAttempt.create({ student: students[2]._id, quiz: q1_1._id, answers: [2, 2, 1, 2], score: 100, passed: true });
await QuizAttempt.create({ student: students[2]._id, quiz: q2_1._id, answers: [1, 1, 2, 0], score: 75, passed: true });
await QuizAttempt.create({ student: students[2]._id, quiz: q3_1._id, answers: [1, 0, 1, 0], score: 50, passed: false });

console.log('✓ Tentatives de quiz créées');

// ─── Résumé ────────────────────────────────────────────────────────────────────

console.log('\n═══════════════════════════════════════════');
console.log('  DONNÉES DE DÉMO CRÉÉES AVEC SUCCÈS');
console.log('═══════════════════════════════════════════');
console.log('\n📚 Cours :');
console.log('  • JavaScript Fondamentaux (5 leçons, 2 QCM)');
console.log('  • React & TypeScript (4 leçons, 2 QCM)');
console.log('  • Node.js & API REST (3 leçons, 1 QCM)');
console.log('\n👤 Comptes étudiants (mot de passe : Student1234!) :');
students.forEach(s => console.log(`  • ${s.email}${s.isFirstLogin ? ' [première connexion]' : ''}`));
console.log('\n🔑 Admin : ladronaaron4@gmail.com / Admin1234!');
console.log('');

await mongoose.disconnect();
