/** Quiz questions, stored as plain data. Each explanation can point to the section it tests. */
export type QuizQuestion = {
	id: string;
	question: string;
	options: { text: string; correct?: boolean; explain: string }[];
	/** Section id on the same page, for "Read the section" links. */
	section?: string;
};

export const whatIsMlQuiz: QuizQuestion[] = [
	{
		id: 'wiml-1',
		question: 'How are AI, machine learning and deep learning related?',
		section: 'what-is-ml',
		options: [
			{
				text: 'Deep learning is part of ML, and ML is part of AI.',
				correct: true,
				explain: 'ML is one way to build AI, and deep learning is one family of ML methods.'
			},
			{
				text: 'They are three names for the same thing.',
				explain: 'They are nested. Deep learning sits inside ML, which sits inside AI.'
			},
			{
				text: 'AI is part of ML, and ML is part of deep learning.',
				explain: 'This is the wrong way round. AI is the widest of the three.'
			}
		]
	},
	{
		id: 'wiml-2',
		question: 'In machine learning, what do we give the computer?',
		section: 'ml-vs-programming',
		options: [
			{
				text: 'Rules and data, and it gives us answers.',
				explain: 'That is traditional programming. A person writes the rules.'
			},
			{
				text: 'Data and answers, and it gives us a model.',
				correct: true,
				explain: 'The algorithm finds the rules from examples. The result is a model.'
			},
			{
				text: 'Only a model, and it gives us data.',
				explain: 'The model is what we get out of training, not what we put in.'
			}
		]
	},
	{
		id: 'wiml-3',
		question: 'A model predicts whether a print will pass or fail. Which type of task is this?',
		section: 'types',
		options: [
			{
				text: 'Regression',
				explain: 'Regression predicts a number. Pass or fail is a category.'
			},
			{
				text: 'Classification',
				correct: true,
				explain: 'The answer is a category, pass or fail, so it is classification.'
			},
			{
				text: 'Clustering',
				explain:
					'Clustering has no answers to learn from. Here every past print has a pass or fail label.'
			},
			{
				text: 'Reinforcement learning',
				explain:
					'Reinforcement learning learns from rewards over many tries. Here we learn from labelled examples.'
			}
		]
	},
	{
		id: 'wiml-4',
		question:
			'You have print jobs with settings but no results. You want to find groups of similar jobs. What do you use?',
		section: 'types',
		options: [
			{
				text: 'Supervised learning',
				explain: 'Supervised learning needs a label for each example. These jobs have none.'
			},
			{
				text: 'Unsupervised learning',
				correct: true,
				explain: 'Clustering is unsupervised. It finds groups without labels, as in Lab 3.'
			},
			{
				text: 'Reinforcement learning',
				explain: 'There are no actions or rewards here, only rows of data.'
			}
		]
	},
	{
		id: 'wiml-5',
		question:
			'Your model does badly on the test data. Which step of the workflow do you go back to?',
		section: 'workflow',
		options: [
			{
				text: 'None. Deploy it and see what happens.',
				explain: 'A weak model gives wrong answers on real prints. Fix it first.'
			},
			{
				text: 'Collect, clean or choose features again.',
				correct: true,
				explain:
					'The workflow is a loop. Better data or better features often help more than a new algorithm.'
			},
			{
				text: 'Split the data again until the score is better.',
				explain:
					'Changing the split to get a better score hides the problem. The model is still weak.'
			}
		]
	}
];
