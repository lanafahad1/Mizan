import { RecipePhoto } from '@/components/home-plan/recipe-photo';
import { Button } from '@/components/ui/button';
import { HomeField, HomePlanPage, panel } from '@/components/home-plan/form';
import { getT } from '@/lib/i18n/server';
import { homeRecipes, reviewHomePlan } from '@/lib/server/home-plan';
import { reviewHomeRecipe } from '@/lib/server/home-plan-actions';
import { serviceCall } from '@/lib/server/data';

export default async function HomeRecipeReviewPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { db, pid, actor } = await reviewHomePlan(id);
  const [t, recipes, { error }, { patient }] = await Promise.all([
    getT(), homeRecipes(db, pid), searchParams, serviceCall(s => s.getPatient(actor, id)),
  ]);
  return <HomePlanPage title="Home recipe reviews" back={`/patients/${pid}?tab=requests`} error={!!error}>
    <p>{t('Review the recipe against the patient’s discharge nutrition plan before returning a cooking card.')}</p>
    <p>{patient.demoId}</p>
    {!recipes.length ? <p>{t('No recipes to review yet.')}</p> : null}
    {recipes.map(recipe => <section key={recipe.id} className={panel}>
      <h2 className="text-xl" dir="auto">{recipe.title}</h2>
      <p className="whitespace-pre-wrap break-words" dir="auto">{recipe.ingredients}</p>
      <p className="whitespace-pre-wrap break-words" dir="auto">{recipe.instructions}</p>
      {recipe.has_photo ? <RecipePhoto id={recipe.id} /> : null}
      {recipe.reviewed_card ? <p>{t('Review complete')}</p> :
        <form action={reviewHomeRecipe.bind(null, id, recipe.id)} className="grid gap-3">
          <HomeField name="portions" label="Portions" max={200} />
          <HomeField name="ingredients" label="Ingredients and quantities" max={2000} value={recipe.ingredients} multiline />
          <HomeField name="instructions" label="Cooking steps" max={2000} value={recipe.instructions} multiline />
          <HomeField name="rationale" label="What changed and why" max={1000} multiline />
          <Button type="submit" className="justify-self-start">{t('Return cooking card')}</Button>
        </form>}
    </section>)}
  </HomePlanPage>;
}
