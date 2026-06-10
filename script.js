document.addEventListener('DOMContentLoaded', () => {
    
    // --- NEURAL NETWORK CANVAS ANIMATION ---
    const canvas = document.getElementById('neural-canvas');
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    let mouse = { x: null, y: null, radius: 150 };
    
    // Resize canvas
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Track mouse
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });
    
    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });
    
    // Particle class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2 + 1;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            // Boundary bounce
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
            
            // Mouse interact (subtle pull)
            if (mouse.x !== null && mouse.y !== null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    this.x -= (dx / dist) * force * 0.4;
                    this.y -= (dy / dist) * force * 0.4;
                }
            }
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(6, 182, 212, 0.4)';
            ctx.fill();
        }
    }
    
    // Initialize particles
    function initParticles() {
        particles = [];
        const count = Math.min(Math.floor((canvas.width * canvas.height) / 15000), 100);
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();
    window.addEventListener('resize', initParticles);
    
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw background base glow
        ctx.fillStyle = 'rgba(3, 7, 18, 1)';
        
        // Update and draw particles
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        // Connect particles
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.15 * (1 - dist/120)})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
            
            // Connect to mouse
            if (mouse.x !== null && mouse.y !== null) {
                let dx = particles[i].x - mouse.x;
                let dy = particles[i].y - mouse.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(6, 182, 212, ${0.25 * (1 - dist/mouse.radius)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
        
        requestAnimationFrame(animate);
    }
    animate();
    
    // --- MOBILE MENU ---
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('mobile-active');
        mobileToggle.classList.toggle('active');
        // Simple toggle bar animations
        const bars = mobileToggle.querySelectorAll('.bar');
        if (mobileToggle.classList.contains('active')) {
            bars[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
            bars[1].style.opacity = '0';
            bars[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
        } else {
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        }
    });
    
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('mobile-active');
            mobileToggle.classList.remove('active');
            const bars = mobileToggle.querySelectorAll('.bar');
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        });
    });
    
    // --- SKILLS TAB FILTERING ---
    const skillTabBtns = document.querySelectorAll('.skills-tab-btn');
    const skillContents = document.querySelectorAll('.skills-category-content');
    
    skillTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            skillTabBtns.forEach(b => b.classList.remove('active'));
            skillContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const targetCategory = btn.getAttribute('data-category');
            const targetContent = document.querySelector(`.skills-category-content[data-category="${targetCategory}"]`);
            targetContent.classList.add('active');
            
            // Re-animate progress bars
            const progressBars = targetContent.querySelectorAll('.skill-progress');
            progressBars.forEach(bar => {
                const width = bar.parentElement.previousElementSibling.querySelector('.skill-val').textContent;
                bar.style.width = '0%';
                setTimeout(() => {
                    bar.style.width = width;
                }, 50);
            });
        });
    });
    
    // --- SCROLL SPY & REVEALS ---
    const sections = document.querySelectorAll('section');
    
    function scrollSpy() {
        const scrollPos = window.scrollY + 120;
        sections.forEach(section => {
            if (scrollPos >= section.offsetTop && scrollPos < (section.offsetTop + section.offsetHeight)) {
                const id = section.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }
    window.addEventListener('scroll', scrollSpy);
    
    // --- CAPSTONE TRAINING CURVE SIMULATOR ---
    const chartCanvas = document.getElementById('training-curve-canvas');
    const chartCtx = chartCanvas.getContext('2d');
    const playBtn = document.getElementById('play-training-btn');
    const epochLabel = document.getElementById('chart-epoch-val');
    const lossLabel = document.getElementById('chart-loss-val');
    
    let simInterval = null;
    let currentEpoch = 100;
    
    // Generate mock training loss curves (stabilizing curves)
    function generateLossData() {
        let trainLoss = [];
        let valLoss = [];
        for (let i = 0; i <= 100; i++) {
            // formula to simulate learning curves (exponential decay + noise)
            let baseTrain = 0.8 * Math.exp(-i / 20) + 0.05;
            let baseVal = 0.85 * Math.exp(-i / 25) + 0.08 + (i > 60 ? (i - 60) * 0.0002 : 0); // slight overfitting at the end
            let noiseTrain = (Math.sin(i * 1.5) * 0.015) / (1 + i/10);
            let noiseVal = (Math.cos(i * 1.2) * 0.02) / (1 + i/10);
            
            trainLoss.push(Math.max(baseTrain + noiseTrain, 0.02));
            valLoss.push(Math.max(baseVal + noiseVal, 0.02));
        }
        return { trainLoss, valLoss };
    }
    
    const lossData = generateLossData();
    
    function drawChart(maxEpochToShow) {
        chartCtx.clearRect(0, 0, chartCanvas.width, chartCanvas.height);
        
        const padding = { top: 10, right: 10, bottom: 20, left: 35 };
        const chartWidth = chartCanvas.width - padding.left - padding.right;
        const chartHeight = chartCanvas.height - padding.top - padding.bottom;
        
        // Draw grid
        chartCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        chartCtx.lineWidth = 1;
        
        // Horizontal gridlines
        for (let i = 0; i <= 4; i++) {
            let y = padding.top + (chartHeight / 4) * i;
            chartCtx.beginPath();
            chartCtx.moveTo(padding.left, y);
            chartCtx.lineTo(chartCanvas.width - padding.right, y);
            chartCtx.stroke();
            
            // Y-axis label
            chartCtx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            chartCtx.font = '8px monospace';
            chartCtx.textAlign = 'right';
            chartCtx.fillText((1.0 - i * 0.25).toFixed(2), padding.left - 6, y + 3);
        }
        
        // Plot curves
        function plotLine(data, color, shadowColor) {
            chartCtx.beginPath();
            chartCtx.strokeStyle = color;
            chartCtx.lineWidth = 2;
            chartCtx.shadowBlur = 6;
            chartCtx.shadowColor = shadowColor;
            
            for (let i = 0; i <= maxEpochToShow; i++) {
                let x = padding.left + (chartWidth / 100) * i;
                // mapping value range [0, 1] to chart height
                let y = padding.top + chartHeight * (1 - data[i]);
                
                if (i === 0) {
                    chartCtx.moveTo(x, y);
                } else {
                    chartCtx.lineTo(x, y);
                }
            }
            chartCtx.stroke();
            chartCtx.shadowBlur = 0; // reset shadow
        }
        
        if (maxEpochToShow >= 0) {
            plotLine(lossData.trainLoss, '#6366f1', 'rgba(99, 102, 241, 0.5)'); // Indigo
            plotLine(lossData.valLoss, '#06b6d4', 'rgba(6, 182, 212, 0.5)');  // Cyan
        }
        
        // X-axis label
        chartCtx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        chartCtx.font = '8px monospace';
        chartCtx.textAlign = 'center';
        chartCtx.fillText('0 Epoch', padding.left, chartCanvas.height - 4);
        chartCtx.fillText('50 Epoch', padding.left + chartWidth / 2, chartCanvas.height - 4);
        chartCtx.fillText('100 Epoch', chartCanvas.width - padding.right, chartCanvas.height - 4);
    }
    
    // Fit canvas to containers
    function resizeChartCanvas() {
        const rect = chartCanvas.parentElement.getBoundingClientRect();
        chartCanvas.width = rect.width;
        chartCanvas.height = 120;
        drawChart(currentEpoch);
    }
    resizeChartCanvas();
    window.addEventListener('resize', resizeChartCanvas);
    
    // Simulate training animation
    function startSimulation() {
        if (simInterval) clearInterval(simInterval);
        
        currentEpoch = 0;
        playBtn.style.pointerEvents = 'none';
        playBtn.style.opacity = '0.5';
        playBtn.innerHTML = 'Training...';
        
        simInterval = setInterval(() => {
            currentEpoch += 2;
            if (currentEpoch >= 100) {
                currentEpoch = 100;
                clearInterval(simInterval);
                playBtn.style.pointerEvents = 'auto';
                playBtn.style.opacity = '1';
                playBtn.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                    Simulate Epochs
                `;
            }
            
            drawChart(currentEpoch);
            epochLabel.textContent = currentEpoch;
            lossLabel.textContent = lossData.valLoss[currentEpoch].toFixed(3);
        }, 40);
    }
    
    playBtn.addEventListener('click', startSimulation);

    // --- CONTACT CHATBOT WIDGET ---
    const messagesBox = document.getElementById('chat-messages-box');
    const optionsBox = document.getElementById('chat-options-box');
    
    function scrollChat() {
        messagesBox.scrollTop = messagesBox.scrollHeight;
    }
    
    // Store original options template
    const originalOptionsHTML = optionsBox.innerHTML;
    
    optionsBox.addEventListener('click', (e) => {
        const btn = e.target.closest('.chat-opt-btn');
        if (!btn) return;
        
        if (btn.classList.contains('restart-btn')) {
            // Restore initial state
            messagesBox.innerHTML = `
                <div class="chat-bubble bot-msg">
                    Hi! I'm Deepa's virtual agent. How can I help you today?
                </div>
            `;
            optionsBox.innerHTML = originalOptionsHTML;
            scrollChat();
            return;
        }
        
        const next = btn.getAttribute('data-next');
        const userText = btn.textContent;
        
        // Disable current options
        optionsBox.innerHTML = '';
        
        // Append user bubble
        const userBubble = document.createElement('div');
        userBubble.className = 'chat-bubble user-msg';
        userBubble.textContent = userText;
        messagesBox.appendChild(userBubble);
        scrollChat();
        
        // Append typing indicator
        const typing = document.createElement('div');
        typing.className = 'typing-loader';
        typing.innerHTML = '<span></span><span></span><span></span>';
        messagesBox.appendChild(typing);
        scrollChat();
        
        // Bot replies after a short delay
        setTimeout(() => {
            // Remove typing loader
            typing.remove();
            
            let botText = '';
            let waUrl = '';
            let waLabel = '';
            
            if (next === 'hire') {
                botText = "That's exciting! Deepa specializes in productionizing GenAI, RAG systems, and ETL pipelines. I recommend scheduling a quick sync. You can message her directly on WhatsApp!";
                waUrl = "https://wa.me/918800609167?text=Hi%20Deepa,%20I%20saw%20your%20portfolio%20and%20would%20love%20to%20discuss%20a%20hiring%20opportunity!";
                waLabel = "Discuss Opportunity on WhatsApp";
            } else if (next === 'collab') {
                botText = "Fantastic! Deepa loves working on complex AI architectures, data automation, and Capstone ML integrations. Let's move this to WhatsApp for a faster chat.";
                waUrl = "https://wa.me/918800609167?text=Hi%20Deepa,%20I'd%20like%20to%20chat%20about%20a%20project%20collaboration!";
                waLabel = "Discuss Project on WhatsApp";
            } else {
                botText = "Hello there! Thanks for visiting. Feel free to connect with Deepa on LinkedIn, or drop a quick hello on WhatsApp!";
                waUrl = "https://wa.me/918800609167?text=Hi%20Deepa,%20just%20dropping%20by%20to%20say%20hello%20after%20seeing%20your%20portfolio!";
                waLabel = "Say Hi on WhatsApp";
            }
            
            const botBubble = document.createElement('div');
            botBubble.className = 'chat-bubble bot-msg';
            botBubble.textContent = botText;
            messagesBox.appendChild(botBubble);
            
            // Append WA Button
            const waButton = document.createElement('a');
            waButton.className = 'chat-wa-btn';
            waButton.href = waUrl;
            waButton.target = '_blank';
            waButton.rel = 'noopener';
            waButton.innerHTML = `
                <svg viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 11.966.01c3.178.001 6.169 1.24 8.419 3.496 2.25 2.256 3.487 5.252 3.486 8.451-.004 6.62-5.34 11.958-11.91 11.958-2.007-.002-3.98-.51-5.732-1.479L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.725 1.451 5.405.002 9.803-4.383 9.805-9.777.001-2.614-1.012-5.07-2.855-6.92S14.07 1.073 11.966 1.073c-5.41 0-9.81 4.39-9.814 9.785-.002 1.62.48 3.208 1.392 4.606l-.934 3.412 3.498-.918zM17.472 14.38c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.71.16-.21.32-.8.98-.98 1.18-.18.21-.36.24-.68.08-.32-.16-1.34-.49-2.55-1.58-.94-.84-1.58-1.88-1.76-2.2-.18-.32-.02-.49.14-.65.15-.14.32-.38.49-.57.17-.18.22-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.71-1.7-.98-2.33-.26-.63-.52-.55-.71-.55-.18-.01-.39-.01-.6-.01-.21 0-.55.08-.84.4-.29.32-1.11 1.09-1.11 2.66 0 1.57 1.14 3.09 1.3 3.3.16.21 2.24 3.43 5.43 4.8.76.33 1.35.53 1.81.68.76.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.6-.37z"/></svg>
                ${waLabel}
            `;
            messagesBox.appendChild(waButton);
            
            // Add restart option
            optionsBox.innerHTML = `
                <button class="chat-opt-btn restart-btn">🔄 Restart Conversation</button>
            `;
            
            scrollChat();
        }, 1000);
    });

    // --- MICRO-INTERACTION: PRINT HOVER CODE ON TERMINAL ---
    const projectCards = document.querySelectorAll('.project-card');
    const terminalTitle = document.querySelector('.terminal-title');
    const terminalLines = document.querySelector('.terminal-body');

    const originalTerminalHTML = terminalLines.innerHTML;

    projectCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            const title = card.querySelector('.project-title').textContent;
            let codeSnippet = '';
            
            if (title.includes('TRAG-Dev')) {
                terminalTitle.textContent = 'trag_evaluation.py';
                codeSnippet = `
<span class="keyword">import</span> rag_evaluator, chroma_db

db = chroma_db.load(persist_dir=<span class="string">"./chroma"</span>)
rag_pipeline = rag_evaluator.init_rag(vectorstore=db)

<span class="comment"># Validate Faithfulness against ground truths</span>
metrics = rag_evaluator.evaluate(
    query=<span class="string">"What are the target outputs?"</span>,
    rag_chain=rag_pipeline,
    eval_framework=<span class="string">"RAGAS"</span>
)
print(f<span class="string">"Faithfulness: {metrics.faithfulness:.2f}"</span>)
print(f<span class="string">"Context Precision: {metrics.precision:.2f}"</span>)

<span class="code-line-output">&gt;&gt;&gt; Faithfulness: 0.92 | Context Precision: 0.88</span>
`;
            } else if (title.includes('Peptide Design')) {
                terminalTitle.textContent = 'peptide_diffusion.py';
                codeSnippet = `
<span class="keyword">import</span> torch, rdkit, diff_pep

model = diff_pep.ConditionalDiffusion(layers=12)
model.load_state_dict(torch.load(<span class="string">"capstone.pt"</span>))

<span class="comment"># Generate with Multi-Objective Optimization</span>
candidates = model.sample_sequences(
    n_samples=50,
    target_properties={<span class="string">"solubility"</span>: <span class="number">0.8</span>, <span class="string">"toxicity"</span>: <span class="number">0.02</span>}
)
predicted_activity = diff_pep.evaluate_efficacy(candidates)
print(f<span class="string">"Activity Boost: +{predicted_activity.gain * 100:.1f}%"</span>)

<span class="code-line-output">&gt;&gt;&gt; Candidates generated: 50 | Mean Efficacy Increase: 25.4%</span>
`;
            } else if (title.includes('Literature Review')) {
                terminalTitle.textContent = 'lit_review_agent.py';
                codeSnippet = `
<span class="keyword">import</span> langchain_agents, biopython_api

query = <span class="string">"antimicrobial peptides clinical trials"</span>
abstracts = biopython_api.fetch_ncbi(query, limit=1000)

agent = langchain_agents.MapReduceAgent(llm=<span class="string">"gemini-2.5"</span>)
results = agent.run_batch_review(
    documents=abstracts, 
    pydantic_schema=ReviewSummarySchema
)
results.save_to_sqlite(<span class="string">"literature_synthesis.db"</span>)
print(f<span class="string">"Summarized abstracts: {len(abstracts)} | saved=True"</span>)

<span class="code-line-output">&gt;&gt;&gt; Processed 1,000 papers. Review time reduced by 60%.</span>
`;
            }
            
            terminalLines.innerHTML = codeSnippet.trim();
        });

        card.addEventListener('mouseleave', () => {
            terminalTitle.textContent = 'deepa_agent.py';
            terminalLines.innerHTML = originalTerminalHTML;
        });
    });
});
