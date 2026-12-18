import {expect} from "chai";
import {CardType} from "../../src/cards/CardType";
import {IProjectCard} from "../../src/cards/IProjectCard";
import {Karen} from "../../src/cards/leaders/Karen";
import {Donation} from "../../src/cards/prelude/Donation";
import {GalileanMining} from "../../src/cards/prelude/GalileanMining";
import {Game} from "../../src/Game";
import {SelectCard} from "../../src/inputs/SelectCard";
import {Player} from "../../src/Player";
import {Resources} from "../../src/Resources";
import {TestingUtils} from "../TestingUtils";
import {TestPlayers} from "../TestPlayers";

describe('Karen', function() {
  let card: Karen; let player: Player; let player2: Player; let game: Game;

  beforeEach(() => {
    card = new Karen();
    player = TestPlayers.BLUE.newPlayer();
    player2 = TestPlayers.RED.newPlayer();
    const gameOptions = TestingUtils.setCustomGameOptions({preludeExtension: true});
    game = Game.newInstance('foobar', [player, player2], player, gameOptions);

    player.megaCredits = 20;
  });

  it('Can act', function() {
    expect(card.canAct()).is.true;
  });

  it('Takes action', function() {
    // A random prelude may be unplayable on an empty board, so use one that always plays.
    game.dealer.preludeDeck.push(new Donation());
    const selectCard = card.action(player) as SelectCard<IProjectCard>;
    expect(selectCard.cards).has.length(1);
    
    selectCard.cb([selectCard.cards[0]]);
    expect(player.playedCards.filter((card) => card.cardType === CardType.PRELUDE)).has.length(1);
  });

  it('Takes action in Generation 4', function() {
    for (let i = 0; i < 3; i++) {
      TestingUtils.forceGenerationEnd(game);
    }

    expect(game.generation).to.eq(4);

    game.dealer.preludeDeck.push(new Donation());
    const selectCard = card.action(player) as SelectCard<IProjectCard>;
    expect(selectCard.cards).has.length(4);
    
    selectCard.cb([selectCard.cards[0]]);
    expect(player.playedCards.filter((card) => card.cardType === CardType.PRELUDE)).has.length(1);
  });

  it('Discards unplayable prelude cards for 15 M€', function() {
    player.megaCredits = 0;
    game.dealer.preludeDeck.push(new GalileanMining());

    const selectCard = card.action(player) as SelectCard<IProjectCard>;
    expect(selectCard.cards).has.length(1);

    selectCard.cb([selectCard.cards[0]]);
    expect(player.playedCards.filter((card) => card.cardType === CardType.PRELUDE)).has.length(0);
    expect(player.megaCredits).to.eq(15);
    expect(player.getProduction(Resources.TITANIUM)).to.eq(0);
  });

  it('Can only act once per game', function() {
    const selectCard = card.action(player) as SelectCard<IProjectCard>;
    selectCard.cb([selectCard.cards[0]]);
    TestingUtils.forceGenerationEnd(game);

    expect(card.isDisabled).is.true;
    expect(card.canAct()).is.false;
  });
});
