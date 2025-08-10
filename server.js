require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Configuration, OpenAIApi } = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

const configuration = new Configuration({ apiKey: process.env.OPENAI_API_KEY });
const openai = new OpenAIApi(configuration);

app.post('/generate-plan', async (req, res) => {
  try {
    const { current_skills = [], target_role, available_hours_per_week = 10 } = req.body || {};
    if (!target_role) return res.status(400).json({ error: 'target_role is required' });

    const prompt = `
You are a career coach. 
Given:
Current skills: ${current_skills.join(", ")}
Target role: ${target_role}
Hours per week: ${available_hours_per_week}

Return JSON only:
{
  "missing_skills": [],
  "learning_path": [{"skill":"","resources":[],"est_hours":0}],
  "timeline_estimate": "",
  "weekly_study_plan": [{"week_number":1,"focus":"","hours_this_week":0}]
}
`;

    const resp = await openai.createChatCompletion({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 700
    });

    res.json(JSON.parse(resp.data.choices[0].message.content));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
