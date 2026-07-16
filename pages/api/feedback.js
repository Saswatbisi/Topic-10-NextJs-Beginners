// pages/api/feedback.js
export default function handler(req, res) {
  if (req.method === 'POST') {
    const { name, email, rating, category, contactMethod, comment, agree } = req.body;
    
    // Server-side validations (Defense in Depth)
    if (!name || !email || !rating || !category || !comment || agree !== true) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields or validation checks failed."
      });
    }
    
    if (category === 'Support' && !contactMethod) {
      return res.status(400).json({
        success: false,
        error: "Please select your preferred contact method."
      });
    }
    
    console.log("Feedback API received payload:", req.body);
    
    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully! Thank you for your review."
    });
  }
  
  res.setHeader('Allow', ['POST']);
  return res.status(405).json({
    success: false,
    error: `Method ${req.method} Not Allowed`
  });
}
