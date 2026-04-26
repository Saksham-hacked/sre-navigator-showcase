import Navbar from './components/Navbar/Navbar.jsx'
import Hero from './components/Hero/Hero.jsx'
import DAGExplorer from './components/DAGExplorer/DAGExplorer.jsx'
import ShortcutGraveyard from './components/ShortcutGraveyard/ShortcutGraveyard.jsx'
import DecoyProblem from './components/DecoyProblem/DecoyProblem.jsx'
import BudgetConstraint from './components/BudgetConstraint/BudgetConstraint.jsx'
import Curriculum from './components/Curriculum/Curriculum.jsx'
import RewardArchitecture from './components/RewardArchitecture/RewardArchitecture.jsx'
import TrainingJourney from './components/TrainingJourney/TrainingJourney.jsx'
import TechStack from './components/TechStack/TechStack.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <Hero />
      <hr className="section-divider" />
      <DAGExplorer />
      <hr className="section-divider" />
      <ShortcutGraveyard />
      <hr className="section-divider" />
      <DecoyProblem />
      <hr className="section-divider" />
      <BudgetConstraint />
      <hr className="section-divider" />
      <Curriculum />
      <hr className="section-divider" />
      <RewardArchitecture />
      <hr className="section-divider" />
      <TrainingJourney />
      <hr className="section-divider" />
      <TechStack />
    </>
  )
}
