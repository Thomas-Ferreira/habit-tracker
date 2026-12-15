import { HabitList } from "../components/HabitList"
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { HabitForm } from "../components/HabitForm";
import { Button } from "../common/button";

export const HabitsPage = () => {
  const token = useAuth().token
  const [displayForm, setDisplayForm] = useState<boolean>(false)

  const renderHabitAction = () => {
    if (displayForm) {
      return (
        <div>
          <HabitForm token={token!} onHabitCreated={() => { setDisplayForm(false) }} />
        </div>
      );
    } else {
      return (
        <div>
          <Button
            onClick={() => setDisplayForm(true)}
            type="button"
            aria-label="Ajouter une habitude"
            className="group shadow-lg shadow-emerald-950/30 transition-all hover:-translate-y-0.5 hover:shadow-emerald-500/20"
          >
            <span aria-hidden="true" className="text-xl leading-none transition-transform group-hover:rotate-90">+</span>
            <span>Ajouter une habitude</span>
          </Button>
        </div>
      );
    }
  };

  return (
    <>
      <div className="flex mb-6">
        {renderHabitAction()}
      </div>
      <HabitList />
    </>
  )
}
