# MiniWall RESTful API - Cloud Computing Coursework

## Module: CSM020 - Cloud Computing

**Coursework:** January to March 2025 study session  
**Submission Deadline:** 31st of March 2025, 13:00 BST

### Coursework Overview

The goal of this coursework is to apply cloud computing concepts, software development methods, and frameworks to develop a **Cloud Software as a Service (SaaS) API**. The project requires the installation, development, and testing of a Cloud SaaS API called **MiniWall**.

### MiniWall Overview

MiniWall is a **RESTful API** that allows users to post their thoughts, views, or criticisms publicly, while other users can browse and interact by commenting and liking posts. The implementation should be done using **Node.js** with a **MongoDB** database and should include authentication using **OAuth**.

### Features and Functionalities

- **User Authentication**:
    - OAuth protocol for secure access.
    - JWT-based authentication for API interactions.
- **Post Management**:
    - Create, Read, Update, and Delete (CRUD) functionalities.
    - Each post includes an ID, title, timestamp, owner, and description.
- **User Interaction**:
    - Users can comment on or like posts.
    - Posts are ranked based on the number of likes.
    - Owners cannot like or comment on their posts.
- **API Validations**:
    - Input validation for text fields (e.g., character limits, email validation).
    - Secure password storage using hashing.

### Coursework Phases

#### **Phase A: Setup and Installation (5 Marks)**

- Install necessary Node.js libraries.
- Run the API locally and provide endpoint URLs.
- Document the setup and folder structure.

#### **Phase B: Authentication and Verification (15 Marks)**

- Implement OAuth for user authentication.
- Ensure only authorized users can post, comment, or like.
- Validate all user input and access control mechanisms.

#### **Phase C: RESTful API Development (30 Marks)**

- Implement CRUD functionalities for posts and comments.
- Maintain chronological order and ranking of posts.
- Document API endpoints with usage examples.

#### **Phase D: Testing (10 Marks)**

- Develop test cases using **Postman/Python**.
- Example test cases include user registration, authentication, and interactions with posts.
- Provide appropriate test descriptions and screenshots.

#### **Phase E: Deployment to Google Cloud Platform (5 Marks)**

- Deploy the project to a **GCP VM using Docker**.
- Provide deployment commands and screenshots.

#### **Phase F: Technical Report (15 Marks)**

- Document implementation details, database schema, API resources, and test results.
- Include references for any external code used.

#### **Phase G: Code Quality and Documentation (20 Marks)**

- Ensure readable, well-structured, and well-commented code.
- Maintain proper database models and code flow.

### Submission Guidelines

- **GitHub Repository**: Upload your code to the assigned GitHub Classroom repository: [GitHub Classroom Link]().
- **Final Submission on Codio**:
    - Clone your GitHub repository to Codio using:
        ```sh
        git clone YOUR_GITHUBCLASSROOM_REPO_LINK
        ```
    - Provide credentials (GitHub personal access token required).
- **Final Submission Requirements**:
    - A **GitHub repository** with complete source code and development history.
    - A **technical report (3000 words)** detailing the implementation and test results.

### Assessment Criteria

Refer to **Appendix C** of the Programme Regulations for detailed assessment criteria.

### Academic Integrity

- Plagiarism is strictly prohibited and will result in severe penalties.
- Ensure all work is original and properly referenced.

For further details, refer to the [University Guidelines on Academic Integrity](https://learn.london.ac.uk/mod/page/view.php?id=3214).

---

**Ensure your final submission includes all necessary files and documentation before the deadline.**
