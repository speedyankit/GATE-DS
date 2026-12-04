import papers from './papers.json' with { type: 'json' };

export { papers };
export const official = {
  syllabus: 'https://gate2027.iitm.ac.in/exam_papers_and_syllabus',
  pattern: 'https://gate2027.iitm.ac.in/question_paper_pattern',
  dates: 'https://gate2027.iitm.ac.in/important_dates',
  archive: 'https://gate2027.iitm.ac.in/download',
  notices: 'https://gate2027.iitm.ac.in/notifications',
  home: 'https://gate2027.iitm.ac.in/',
  keys: 'https://gate2026.iitg.ac.in/QPs-answer-keys.html',
  older: 'https://gate2026.iitg.ac.in/download.html',
  iitm: 'https://mtechadm.iitm.ac.in/',
  iisc: 'https://iisc.ac.in/admissions/',
  ccmt: 'https://ccmt.admissions.nic.in/',
};
export const dates = [6, 7, 13, 14, 20, 21].map(day => `2027-02-${String(day).padStart(2,'0')}`);
const engineering = 'AE AG BM BT CE CH CS EC EE ES IN ME MN MT NM PE PI'.split(' ');
const rows = [
  ['percent', 'GA', 'Quantitative aptitude', 'Successive percentage changes', 'Multiply the factors for successive percentage changes. Each change uses the value immediately before it.', 'Final = Initial × (1 + r₁) × (1 + r₂)', 'A price of ₹200 rises by 10% to ₹220, then falls by 10% to ₹198. The net change is a 1% decrease.', 'Adding percentage changes treats them as if they use the same base.', 'What value is the second percentage applied to?'],
  ['ratio', 'GA', 'Quantitative aptitude', 'Ratios and proportions', 'A ratio a:b allocates a + b equal shares. First find the value of one share, then multiply by the required number of shares.', 'First share = Total × a / (a + b)', 'A ₹360 budget divided in the ratio 2:3 allocates ₹144 and ₹216.', 'Using a/b as a fraction of the total gives the wrong denominator.', 'How many equal shares does a 2:3 ratio represent?'],
  ['speed', 'GA', 'Quantitative aptitude', 'Average speed', 'Average speed is total distance divided by total time. For equal distances, a slower leg consumes more time and has a greater influence on the result.', 'For equal distances at speeds u and v: average = 2uv / (u + v)', 'Travel 60 km at 30 km/h, then 60 km at 60 km/h. The trip covers 120 km in 3 hours, averaging 40 km/h.', 'Taking the arithmetic mean of the two speeds is valid for equal travel times.', 'Which quantity is equal in this example: distance or time?'],
  ['logic', 'GA', 'Analytical aptitude', 'Conditionals and contrapositives', 'If P implies Q, then whenever P holds Q must hold. The same rule rules out P whenever Q is false.', 'P ⇒ Q is equivalent to ¬Q ⇒ ¬P', 'If an integer is divisible by 4, it is even. If it is odd, it is not divisible by 4.', 'The converse Q ⇒ P needs separate proof. For example, 6 is even but is not divisible by 4.', 'If Q is false, what does P ⇒ Q tell you about P?'],
  ['matrix', [...engineering,'DA','MA','PH','XE'], 'Linear algebra', 'Determinants and invertibility', 'For a square matrix, a nonzero determinant means the column vectors are linearly independent and the matrix is invertible.', 'For [[a, b], [c, d]], det(A) = ad − bc', 'For [[3, 2], [4, 1]], the determinant is 3 − 8 = −5, so the matrix is invertible.', 'Reversing the two products flips the sign. A negative determinant can still be nonzero.', 'What does a zero determinant tell you about the columns?'],
  ['calculus', [...engineering,'DA','MA','PH','XE'], 'Calculus', 'Stationary points', 'For a differentiable function, an interior local extremum requires zero first derivative. A positive second derivative at a stationary point gives a strict local minimum.', 'f′(x*) = 0 and f″(x*) > 0 ⇒ strict local minimum', 'For f(x)=x²−6x+2, solve 2x−6=0 to obtain x=3. Since f″=2, the stationary point is a minimum.', 'A zero first derivative alone can also occur at a stationary inflection, as for x³ at zero.', 'What else must you check to classify a stationary point?'],
  ['probability', [...engineering,'DA','MA','ST','XE'], 'Probability', 'Conditional probability and Bayes’ rule', 'Condition on an event by restricting to outcomes where it occurred. Bayes’ rule reverses the direction of conditioning once the prior and evidence are known.', 'P(A | B) = P(B | A)P(A) / P(B), for P(B) > 0', 'Two equally likely boxes have red-ball proportions 1/4 and 3/4. Given a red ball, the second box has probability (3/4 × 1/2)/(1/2) = 3/4.', 'P(A | B) and P(B | A) are usually different.', 'How do you compute P(B) when there are two possible originating boxes?'],
  ['search', ['CS','DA'], 'Algorithms', 'Binary search', 'On sorted data, compare the middle key and discard the half that cannot contain the target. Each comparison reduces the remaining search interval.', 'Worst-case comparisons on n ≥ 1 keys: ⌊log₂ n⌋ + 1', 'For 16 sorted items, searching beyond the largest item with the lower midpoint visits indices 7, 11, 13, 14 and 15.', 'Binary search requires the data to be sorted according to the comparison and efficient random access for logarithmic total time.', 'Which half do you discard when the middle key is smaller than the target?'],
  ['graph', ['CS','DA'], 'Algorithms', 'Breadth-first search', 'Breadth-first search uses a queue to explore vertices in increasing edge distance from the source. Mark vertices when enqueuing to avoid repeated entries.', 'Adjacency-list traversal: O(V + E)', 'With edges S–A, S–B, A–T, the shortest distance from S to T is 2 edges.', 'BFS shortest paths assume equal edge costs. Use an algorithm appropriate to the weights otherwise.', 'Why does a queue process all distance-one vertices before any distance-two vertex?'],
  ['sql', ['CS','DA'], 'Databases', 'SQL grouping and aggregate counts', 'GROUP BY partitions rows into groups before aggregate expressions are evaluated. HAVING filters groups by aggregate conditions.', 'COUNT(*) counts rows. COUNT(column) counts non-NULL values.', 'For values 10, NULL and 20 in one group, COUNT(*) = 3 and COUNT(value) = 2.', 'A WHERE clause filters individual rows before grouping, so it cannot filter by a group count.', 'Which count changes if you insert another row with a NULL value?'],
  ['paging', ['CS'], 'Operating systems', 'Page offsets', 'With fixed-size pages, the byte address splits into a virtual page number and an offset. The offset is unchanged by translation.', 'For a page size of 2ᵏ bytes, the offset uses k bits.', 'A 4 KiB page contains 2¹² bytes. The lowest 12 address bits identify the byte within a page.', 'KiB uses 1024 bytes. The total virtual address width does not determine the offset width by itself.', 'What part of an address changes during page translation?'],
  ['circuits', ['EE','EC','IN','BM','RA'], 'Circuit theory', 'Resistors in series', 'With no branching between series resistors, the same current passes through each one. Their voltage drops add.', 'Rₑq = ΣRᵢ and I = V / Rₑq', 'A 12 V ideal source across 2 Ω and 4 Ω in series drives 2 A. The drops are 4 V and 8 V.', 'Voltage divides in proportion to resistance only for a series path carrying a common current.', 'Why does the 4 Ω resistor have twice the voltage drop?'],
  ['stress', ['ME','CE','AE','PI','RA','XE'], 'Solid mechanics', 'Axial normal stress', 'Under a centric axial load, use force divided by cross-sectional area for the nominal normal stress away from load introduction.', 'σ = F / A and 1 N/mm² = 1 MPa', 'A tensile load of 8,000 N on a bar of area 400 mm² gives 20 MPa nominal tensile stress.', 'Using surface area instead of cross-sectional area gives an incorrect stress.', 'If the load is constant and the area doubles, what happens to nominal stress?'],
  ['thermo', ['ME','AE','CH','PI','XE'], 'Thermodynamics', 'First law for a closed system', 'Energy changes because of heat and work crossing the system boundary. Here heat into the system and work done by the system are positive.', 'ΔE = Q − W. With negligible kinetic and potential changes, ΔE = ΔU.', 'If a closed system receives 80 kJ of heat and does 25 kJ of work, its internal energy increases by 55 kJ under the stated assumptions.', 'Check the work sign convention before substituting values.', 'When is the closed-system change in total energy equal to the change in internal energy?'],
  ['regression', ['DA','ST'], 'Machine learning', 'Mean squared error', 'Mean squared error averages squared prediction residuals. Squaring removes the sign and weights large residuals more strongly.', 'MSE = (1/n) Σ(yᵢ − ŷᵢ)²', 'With residuals −2 and 4, MSE is (4 + 16)/2 = 10. RMSE is √10 in the original target units.', 'Do not average the residuals before squaring. Opposite signs can cancel.', 'What happens to the MSE contribution of a residual if its magnitude doubles?'],
];
export const lessons = rows.map(([id, codes, subject, title, concept, formula, example, mistake, recall]) => ({
  id, codes, subject, title, concept, formula, example, mistake, recall,
}));

export function eligible(paper) {
  return lessons.filter(lesson => lesson.codes === 'GA' || lesson.codes.includes(paper));
}

const choice = (prompt, options, key, solution, type = 'MCQ') => ({ prompt, options, key, solution, type });
const numerical = (prompt, value, solution) => ({ type:'NAT', prompt, key:[value,value], solution });

export function makeQuestion(lesson, nonce, level = 1) {
  const n = nonce % 7 + 2;
  const m = nonce % 5 + 3;
  let question;
  switch (lesson.id) {
    case 'percent': {
      const pct = n * 10;
      question = level === 1
        ? numerical(`A price of ₹1000 increases by ${pct}%. Give the new price in rupees.`, 1000 + 10*pct, `Multiply 1000 by (1 + ${pct}/100). The price is ₹${1000 + 10*pct}.`)
        : numerical(`A price rises by ${pct}% and then falls by ${pct}%. What is the overall percentage decrease? Enter a positive number.`, n*n, `The final multiplier is (1 + ${n}/10)(1 − ${n}/10) = 1 − ${n*n}/100. The decrease is ${n*n}%.`);
      break;
    }
    case 'ratio':
      question = numerical(`Split ${(n+m)*m*10} units in the ratio ${n}:${m}. How many units are in the first share?`, n*m*10, `Divide the total by ${n+m} equal parts and multiply by ${n}. The first share is ${n*m*10}.`); break;
    case 'speed':
      question = numerical(`You travel equal distances at ${3*n*10} km/h and ${6*n*10} km/h. Find the average speed in km/h.`, 4*n*10, `Use 2uv/(u+v) for equal distances. Substitution gives ${4*n*10} km/h.`); break;
    case 'logic':
      question = choice(`An integer divisible by ${2*n} must be even. Which statements are necessarily true?`, [`An odd integer is not divisible by ${2*n}.`, `Every even integer is divisible by ${2*n}.`, `If an integer is divisible by ${2*n}, it is divisible by 2.`, `Any number not divisible by ${2*n} is odd.`], [0,2], 'The original implication and its contrapositive both hold. Its converse and inverse need not hold.', 'MSQ'); break;
    case 'matrix':
      question = numerical(`Find the determinant of [[${n}, 2], [${m}, 3]].`, 3*n-2*m, `Compute ad − bc = 3 × ${n} − 2 × ${m} = ${3*n-2*m}.`); break;
    case 'calculus':
      question = numerical(`At what x does f(x) = x² − ${2*n}x + ${m} attain its minimum?`, n, `Set f′(x) = 2x − ${2*n} to zero. Because f″(x)=2>0 everywhere, x=${n} is the unique global minimum.`); break;
    case 'probability':
      question = choice(`A jar contains ${n} red beads and ${m} blue beads. What is the exact probability of red on a single uniform draw?`, [`${n}/${n+m}`, `${n}/${m}`, `${n+m}/${n}`, '1'], [0], 'Divide the number of red beads by the total number of beads.'); break;
    case 'search':
      question = numerical(`A sorted array contains exactly 2^${n} distinct keys. What is the maximum number of midpoint comparisons needed by ordinary binary search?`, n+1, `Each comparison at least halves the remaining interval. From 2^${n} items, the longest path reaches one item after ${n} reductions, with one final comparison.`); break;
    case 'graph':
      question = choice('In an unweighted graph with an adjacency list, choose every true statement about BFS from a source.', ['It can compute shortest distances to reachable vertices.', 'It uses a FIFO queue.', 'It visits all vertices even when some are unreachable.', 'It always produces a minimum-weight path for arbitrary edge weights.'], [0,1], 'A FIFO queue visits vertices in layers of increasing edge distance. Only reachable vertices can be visited, and weighted costs require a different method.', 'MSQ'); break;
    case 'sql':
      question = numerical(`A group contains ${n+m} rows, with NULL in the queried column for ${m} rows. What does COUNT(column) return?`, n, `COUNT(column) ignores NULL, so it counts ${n+m} − ${m} = ${n} rows.`); break;
    case 'paging':
      question = numerical(`A byte-addressed system uses pages of ${2**n} KiB. How many bits make up the page offset?`, n+10, `One KiB is 2¹⁰ bytes, so the page has 2^(${n}+10) bytes and needs ${n+10} offset bits.`); break;
    case 'circuits':
      question = numerical(`Two series resistors of ${n} Ω and ${m} Ω are connected across ${2*(n+m)} V. What is the current in amperes?`, 2, `The total resistance is ${n+m} Ω. Ohm’s law gives ${2*(n+m)} / ${n+m} = 2 A.`); break;
    case 'stress':
      question = numerical(`A centric tensile force of ${n*m*1000} N acts on a uniform cross section of ${m*100} mm². Give the nominal tensile stress in MPa.`, n*10, `Divide force by area: ${n*m*1000} / ${m*100} = ${n*10} N/mm², equal to ${n*10} MPa.`); break;
    case 'thermo':
      question = numerical(`A closed system absorbs ${n*10+80} kJ of heat and does ${m*5} kJ of work. Changes in kinetic and potential energy are negligible. Find ΔU in kJ.`, n*10+80-m*5, `Use ΔU=Q−W=${n*10+80}−${m*5}=${n*10+80-m*5} kJ.`); break;
    case 'regression':
      question = numerical(`Two predictions have residuals −${2*n} and ${2*m}. Compute the mean squared error.`, 2*(n*n+m*m), `Square both residuals and divide their sum by two: ((−${2*n})²+${2*m}²)/2 = ${2*(n*n+m*m)}.`); break;
    default:
      throw new Error('Unsupported practice topic');
  }
  if (question.type === 'MCQ') {
    const shift = nonce % question.options.length;
    question.options = [...question.options.slice(shift), ...question.options.slice(0, shift)];
    question.key = question.key.map(index => (index - shift + question.options.length) % question.options.length);
  }
  return { ...question, topic: lesson.id, topicTitle: lesson.title, subject: lesson.subject,
    detail: lesson.mistake, formula: lesson.formula, level, marks: level, seconds: level === 1 ? 75 : 120 };
}
