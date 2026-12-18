import {expect} from 'chai';
import {Player} from '../../../src/Player';
import {TestingUtils} from '../../TestingUtils';
import {TestPlayers} from '../../TestPlayers';
import {Game, GameOptions} from '../../../src/Game';
import {ColonyName} from '../../../src/colonies/ColonyName';
import {SelectColony} from '../../../src/inputs/SelectColony';
import {SelectHowToPayDeferred} from '../../../src/deferredActions/SelectHowToPayDeferred';
import {VitalColony} from '../../../src/cards/community/preludes/VitalColony';

describe('VitalColony', function() {
  let card : VitalColony; let player : Player; let game : Game;

  beforeEach(() => {
    card = new VitalColony();
    player = TestPlayers.BLUE.newPlayer();
    const redPlayer = TestPlayers.RED.newPlayer();

    const gameOptions = TestingUtils.setCustomGameOptions({coloniesExtension: true}) as GameOptions;
    game = Game.newInstance('foobar', [player, redPlayer], player, gameOptions);
  });

  it('Should play', function() {
    player.megaCredits = 5;
    card.play(player);
    expect(game.deferredActions).has.lengthOf(3);

    const selectColony = game.deferredActions.pop()!.execute() as SelectColony;
    selectColony.cb((<any>ColonyName)[selectColony.coloniesModel[0].name.toUpperCase()]);

    const openColonies = game.colonies.filter((colony) => colony.isActive);
    expect(openColonies[0].colonies.find((c) => c === player.id)).is.not.undefined;

    // Only run the payment: the doubled placement bonus depends on which colony was picked.
    let payment = game.deferredActions.pop();
    while (payment !== undefined && !(payment instanceof SelectHowToPayDeferred)) {
      payment = game.deferredActions.pop();
    }
    expect(payment).instanceOf(SelectHowToPayDeferred);
    payment!.execute();
    expect(player.megaCredits).eq(0);
  });

  it('Cannot play without 5 M€', function() {
    player.megaCredits = 4;
    expect(card.canPlay(player)).is.false;
    player.megaCredits = 5;
    expect(card.canPlay(player)).is.true;
  });
});
