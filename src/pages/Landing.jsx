import React from 'react';
import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const LandingContainer = styled.div`
  min-height: 100vh;
  width: 100vw;
  background-color: var(--bg-obsidian);
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
`;

const NavBar = styled.nav`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem 4rem;
  z-index: 10;
`;

const Brand = styled.div`
  font-family: var(--font-ui);
  font-weight: 700;
  font-size: 2rem;
  letter-spacing: -0.05em;
  
  span {
    color: var(--accent-cyan);
  }
`;

const NavLinks = styled.div`
  display: flex;
  gap: 2rem;
  font-family: var(--font-mono);
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  
  a {
    color: var(--text-secondary);
    text-decoration: none;
    transition: color 0.3s;
    
    &:hover {
      color: var(--accent-cyan);
    }
  }
`;

const HeroSection = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding: 0 10vw;
  z-index: 10;
`;

const Headline = styled(motion.h1)`
  font-family: var(--font-ui);
  font-size: 5rem;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 1.5rem;
  max-width: 800px;
  
  span {
    background: linear-gradient(135deg, var(--accent-cyan), var(--accent-lime));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
`;

const SubHeadline = styled(motion.p)`
  font-family: var(--font-mono);
  color: var(--text-secondary);
  font-size: 1.25rem;
  max-width: 600px;
  margin-bottom: 3rem;
  line-height: 1.6;
`;

const EnterButton = styled(motion.button)`
  background: transparent;
  border: 1px solid var(--accent-cyan);
  color: var(--accent-cyan);
  padding: 1.25rem 3rem;
  font-family: var(--font-mono);
  font-size: 1.2rem;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: var(--accent-cyan);
    transition: all 0.3s ease;
    z-index: -1;
  }
  
  &:hover {
    color: var(--bg-obsidian);
    box-shadow: 0 0 20px var(--accent-cyan-glow);
    &::before {
      left: 0;
    }
  }
`;

const BackgroundGrid = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    linear-gradient(rgba(0, 255, 204, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 255, 204, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
  z-index: 1;
  transform: perspective(500px) rotateX(60deg) translateY(-100px) translateZ(-200px);
  animation: gridMove 20s linear infinite;

  @keyframes gridMove {
    0% { transform: perspective(500px) rotateX(60deg) translateY(0) translateZ(-200px); }
    100% { transform: perspective(500px) rotateX(60deg) translateY(50px) translateZ(-200px); }
  }
`;

const GlowOrb = styled.div`
  position: absolute;
  width: 600px;
  height: 600px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(0,255,204,0.1) 0%, rgba(10,10,10,0) 70%);
  top: -200px;
  right: -200px;
  z-index: 1;
`;

export default function Landing() {
  const navigate = useNavigate();

  return (
    <LandingContainer>
      <BackgroundGrid />
      <GlowOrb />
      
      <NavBar>
        <Brand>Tech<span>Nova</span></Brand>
      
      </NavBar>

      <HeroSection>
        <Headline
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Building the <span>Future</span> of Cybernetics.
        </Headline>
        
        <SubHeadline
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
        >
          TechNova is a global leader in advanced neural interfaces, robotics, and quantum computing infrastructure. We don't just predict tomorrow—we engineer it.
        </SubHeadline>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
        >
          <EnterButton onClick={() => navigate('/login')}>
            [ SYSTEM_LOGIN ]
          </EnterButton>
        </motion.div>
      </HeroSection>
    </LandingContainer>
  );
}
