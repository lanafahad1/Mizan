import { randomUUID } from 'node:crypto';
import { RecipePhotoField } from '@/components/home-plan/recipe-photo-field';
import { RecipePhoto } from '@/components/home-plan/recipe-photo';
import { Button } from '@/components/ui/button';
import { HomeField, HomePlanPage, panel } from '@/components/home-plan/form';
import { ShareCookingCard } from '@/components/home-plan/share-card';
import { recipePhotoHint } from '@/lib/recipe-photo';
import { getT } from '@/lib/i18n/server';
import { homeRecipes, patientHomePlan } from '@/lib/server/home-plan';
import { sendHomeRecipe } from '@/lib/server/home-plan-actions';

export default async function HomeRecipesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { db, pid } = await patientHomePlan();
  const [t, recipes, { error }] = await Promise.all([getT(), homeRecipes(db, pid), searchParams]);
  return <HomePlanPage title="Meals at home" back="/my-meals" error={error === 'photo' ? recipePhotoHint : !!error}>
    {recipes.map(recipe => {
      const card = recipe.reviewed_card;
      const title = t(recipe.title);
      return <section key={recipe.id} className={panel}>
        <h2 className="text-xl" dir="auto">{title}</h2>
        <p className="text-sm text-muted-foreground">{t(card ? 'Reviewed by your dietitian' : 'Awaiting review')}</p>
        {recipe.has_photo ? <RecipePhoto id={recipe.id} /> : null}
        {card ? <>
          <dl className="grid gap-3">
            {([['What changed and why', card.rationale], ['Portions', card.portions], ['Ingredients', card.ingredients], ['Cooking steps', card.instructions]] as const).map(([label, value]) =>
              <div key={label}><dt className="font-semibold">{t(label)}</dt><dd className="whitespace-pre-wrap break-words" dir="auto">{t(value)}</dd></div>,
            )}
          </dl>
          <ShareCookingCard text={[[title], [t('Portions'), t(card.portions)], [t('Ingredients'), t(card.ingredients)], [t('Cooking steps'), t(card.instructions)]].map(lines => lines.join('\n')).join('\n\n')} />
        </> : null}
      </section>;
    })}
    <form action={sendHomeRecipe} className={panel}>
      <h2 className="text-xl">{t('Send a recipe')}</h2>
      <input type="hidden" name="submission" value={randomUUID()} />
      <HomeField name="title" label="Dish name" max={100} />
      <HomeField name="ingredients" label="Ingredients and quantities" max={2000} multiline />
      <HomeField name="instructions" label="How your family makes it" max={2000} multiline />
      <RecipePhotoField />
      <Button type="submit" className="self-start">{t('Send to the nutrition team')}</Button>
    </form>
  </HomePlanPage>;
}
